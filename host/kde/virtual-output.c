// SPDX-License-Identifier: MIT
// Keep one KDE virtual output alive. No VNC server or input control.
#include <errno.h>
#include <poll.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <wayland-client.h>
#include "screencast-client.h"
static struct zkde_screencast_unstable_v1 *manager;
static unsigned version;static volatile sig_atomic_t stop;static int failure;
static void signal_stop(int s){(void)s;stop=1;}
static void global(void *d,struct wl_registry *r,uint32_t n,const char *i,uint32_t v){
 (void)d;if(!strcmp(i,"zkde_screencast_unstable_v1")&&!manager){version=v<4?v:4;manager=wl_registry_bind(r,n,&zkde_screencast_unstable_v1_interface,version);}}
static void removed(void*d,struct wl_registry*r,uint32_t n){(void)d;(void)r;(void)n;}
static void closed(void*d,struct zkde_screencast_stream_unstable_v1*s){(void)d;(void)s;stop=1;}
static void created(void*d,struct zkde_screencast_stream_unstable_v1*s,uint32_t node){(void)d;(void)s;printf("Virtual output ready; PipeWire node %u\n",node);fflush(stdout);}
static void failed(void*d,struct zkde_screencast_stream_unstable_v1*s,const char*error){(void)d;(void)s;fprintf(stderr,"Virtual output failed: %s\n",error);failure=1;stop=1;}
int main(int argc,char **argv){
 int probe=argc==2&&!strcmp(argv[1],"--probe");
 const char *name=argc>1?argv[1]:"NeonDeck-TV";int width=argc>2?atoi(argv[2]):1920,height=argc>3?atoi(argv[3]):1080;
 if(!probe&&(strlen(name)>64||width<640||width>3840||height<480||height>2160)){fprintf(stderr,"Usage: %s [name width height] | --probe\n",argv[0]);return 2;}
 struct wl_display *display=wl_display_connect(NULL);if(!display){perror("Wayland connection");return 1;}
 struct wl_registry *registry=wl_display_get_registry(display);const struct wl_registry_listener rl={global,removed};wl_registry_add_listener(registry,&rl,NULL);
 if(wl_display_roundtrip(display)<0||!manager||version<2){fprintf(stderr,"KDE screencast interface unavailable; check Wayland session and registered desktop entry\n");wl_display_disconnect(display);return 1;}
 if(probe){printf("KDE virtual output protocol version %u available\n",version);zkde_screencast_unstable_v1_destroy(manager);wl_registry_destroy(registry);wl_display_disconnect(display);return 0;}
 signal(SIGINT,signal_stop);signal(SIGTERM,signal_stop);
 struct zkde_screencast_stream_unstable_v1 *stream=version>=4?zkde_screencast_unstable_v1_stream_virtual_output_with_description(manager,name,"NeonDeck TV - fourth monitor",width,height,wl_fixed_from_int(1),ZKDE_SCREENCAST_UNSTABLE_V1_POINTER_HIDDEN):zkde_screencast_unstable_v1_stream_virtual_output(manager,name,width,height,wl_fixed_from_int(1),ZKDE_SCREENCAST_UNSTABLE_V1_POINTER_HIDDEN);
 const struct zkde_screencast_stream_unstable_v1_listener sl={.closed=closed,.created=created,.failed=failed};zkde_screencast_stream_unstable_v1_add_listener(stream,&sl,NULL);
 while(!stop){if(wl_display_dispatch_pending(display)<0){failure=1;break;}if(wl_display_flush(display)<0&&errno!=EAGAIN){failure=1;break;}struct pollfd fd={wl_display_get_fd(display),POLLIN,0};int ready=poll(&fd,1,1000);if(ready<0&&errno==EINTR)continue;if(ready<0||fd.revents&(POLLERR|POLLHUP)){failure=1;break;}if(ready>0&&wl_display_dispatch(display)<0){failure=1;break;}}
 zkde_screencast_stream_unstable_v1_close(stream);zkde_screencast_unstable_v1_destroy(manager);wl_registry_destroy(registry);wl_display_flush(display);wl_display_disconnect(display);return failure;
}
