// Full body fight animation. Every pose is a list of joint angles in degrees, blended between key frames and laid over the idle clip.
// Time in attack keys: 0 start, 1 the moment of impact, 2 the end. So the drawing always meets the rules in battle.js.
import * as T from 'three'
const D=Math.PI/180
// y lift, fwd step, pitch/spin/roll of the whole body (pitch + falls forward, spin + turns left), hip yaw, lean + forward, turn + to the left, tilt + to the left,
// nod, look, right arm: raise ra, cross rx, spread rs, elbow re. Left arm la lx ls le. Right leg rt raise, ro out, rk knee, rf foot. Left lt lo lk lf. g, gr grip of the weapon, h left hand weapon.
const names=['y','fwd','pitch','spin','roll','hip','lean','turn','tilt','nod','look','ra','rx','rs','re','la','lx','ls','le','rt','ro','rk','rf','lt','lo','lk','lf','g','gr','h']
const at=Object.fromEntries(names.map((n,i)=>[n,i]));export const N=names.length
export const vec=(o,base)=>{const v=base?Float32Array.from(base):new Float32Array(N);for(const k in o)v[at[k]]=o[k];return v}
const stances={
 fist:vec({hip:-24,turn:-22,lean:12,nod:2,look:40,ra:46,rs:8,rx:20,re:112,la:62,ls:4,lx:12,le:84,lt:30,lk:36,lo:6,rt:-16,rk:34,ro:12}),
 sword:vec({hip:-18,turn:-18,lean:8,look:32,ra:34,rs:24,re:62,g:18,la:38,ls:20,le:70,lt:26,lk:32,lo:6,rt:-14,rk:30,ro:12}),
 hammer:vec({hip:-20,turn:-24,lean:8,look:38,ra:52,rs:12,re:92,g:0,la:62,lx:34,le:78,lt:26,lk:34,lo:10,rt:-14,rk:32,ro:16}),
 ninja:vec({hip:-22,turn:-14,lean:26,nod:-16,look:30,ra:30,rs:30,re:78,g:8,la:46,ls:24,le:78,h:8,lt:46,lk:66,lo:10,rt:-18,rk:52,ro:18}),
 gun:vec({hip:-14,turn:-8,lean:2,look:20,ra:26,rs:12,re:84,g:90,la:26,ls:12,le:84,h:90,lt:16,lk:18,lo:6,rt:-10,rk:20,ro:10}),
 staff:vec({hip:-14,turn:-10,lean:4,look:22,ra:24,rs:22,re:56,g:-14,la:30,ls:24,le:74,lt:14,lk:16,lo:5,rt:-10,rk:18,ro:9}),
}
export const stance=st=>stances[st]
const S=1 // ease mark: strike, fast in and hard stop
const step1={lt:50,lk:44,rt:-34,rk:12}
// name: [[time, pose, ease]]
const A={
 // Fists
 jab:[[.5,{turn:-38,la:48,le:118,lean:4}],[1,{turn:26,hip:-6,lean:20,look:-16,la:94,lx:0,le:2,ra:64,re:118,...step1},S],[1.35,{turn:22,hip:-6,lean:18,look:-14,la:92,le:6,ra:64,re:118,...step1}]],
 cross:[[.5,{turn:-56,hip:-34,ra:44,re:124,rs:18,lean:2,look:70}],[1,{turn:44,hip:30,lean:24,look:-60,ra:96,rx:-4,rs:0,re:0,la:66,le:120,lt:52,lk:50,rt:-44,rk:10},S],[1.4,{turn:46,hip:30,lean:24,look:-60,ra:94,rs:0,rx:0,re:6,la:66,le:120,lt:52,lk:50,rt:-42,rk:12}]],
 round:[[.45,{hip:-46,turn:-20,look:50,rt:16,ro:34,rk:96,lt:8,lk:18,la:70,le:90}],[1,{hip:74,turn:-30,look:-40,tilt:30,lean:-4,rt:8,ro:98,rk:0,lt:0,lo:-6,lk:12,ra:-20,rs:52,re:30,la:60,ls:30,le:80},S],[1.45,{hip:122,turn:-34,look:-60,tilt:22,rt:12,ro:78,rk:20,lt:0,lk:16,ra:-10,rs:50,re:40}],[1.75,{hip:40,rt:10,ro:26,rk:60}]],
 upper:[[.55,{lean:42,turn:-46,hip:-30,nod:-20,look:58,ra:-6,rs:8,re:92,la:70,le:100,lt:66,lk:92,rt:10,rk:84}],[1,{y:.16,lean:-10,turn:38,hip:26,look:-50,nod:-18,ra:122,rx:-44,rs:0,re:60,la:20,le:90,lt:16,lk:10,rt:-22,rk:6,rf:-34},S],[1.4,{y:.34,lean:-20,turn:48,hip:34,nod:-26,look:-56,ra:176,rx:14,rs:0,re:22,la:4,le:70,lt:10,lk:30,rt:-24,rk:10,rf:-40}]],
 haymaker:[[.35,{hip:-54,turn:-40,lean:-8,look:78,ra:10,rs:50,re:110,la:92,le:10,lt:24,lk:40,rt:-10,rk:58}],[.8,{hip:-60,turn:-50,lean:-12,look:86,ra:4,rs:58,re:118,la:96,le:4,lt:28,lk:44,rt:-8,rk:66}],[1,{fwd:.18,hip:44,turn:44,lean:30,look:-72,ra:98,rx:-78,rs:0,re:0,la:-24,ls:20,le:70,lt:64,lk:62,rt:-52,rk:6},S],[1.5,{fwd:.18,hip:48,turn:52,lean:34,look:-74,ra:90,rx:26,rs:0,re:4,la:-26,ls:20,le:70,lt:64,lk:64,rt:-52,rk:8}]],
 jumpkick:[[.5,{lean:10,rt:70,rk:110,lt:50,lk:90,ra:20,la:60}],[1,{pitch:-14,hip:10,turn:0,lean:12,look:0,rt:96,rk:0,ro:4,lt:44,lk:118,ra:-36,rs:30,re:50,la:70,ls:16,le:60},S],[2,{pitch:-10,hip:10,turn:0,lean:10,look:0,rt:88,rk:6,lt:44,lk:112,ra:-30,rs:30,re:50}]],
 rocket:[[.7,{hip:-56,turn:-46,lean:26,look:84,ra:-20,rs:20,re:104,la:80,le:40,lt:60,lk:86,rt:-6,rk:80}],[1,{pitch:30,hip:26,turn:40,lean:26,look:-54,nod:-34,ra:120,rx:0,rs:0,re:0,la:-44,ls:22,le:24,lt:46,lk:80,rt:-52,rk:10,rf:-40},S],[1.75,{pitch:26,hip:28,turn:42,lean:26,look:-56,nod:-32,ra:116,rs:0,re:0,la:-44,ls:22,le:24,lt:46,lk:70,rt:-50,rk:10}]],
 flurry:[[1,{lean:22,hip:0,turn:0,look:0,ra:92,rs:0,re:10,la:80,le:110,lt:48,lk:52,rt:-34,rk:26}],[2,{lean:22,hip:0,turn:0,look:0,lt:48,lk:52,rt:-34,rk:26}]],
 // Sword
 slashR:[[.5,{hip:-40,turn:-52,lean:4,look:84,ra:84,rx:-52,rs:14,re:64,g:0,la:70,le:60}],[1,{hip:10,turn:16,lean:20,look:-20,ra:86,rx:6,rs:0,re:2,g:80,la:20,ls:34,le:60,...step1},S],[1.35,{hip:26,turn:48,lean:18,look:-62,ra:74,rx:70,rs:0,re:14,g:92,la:-16,ls:40,le:60,...step1}]],
 slashL:[[.5,{hip:26,turn:54,lean:8,look:-72,ra:78,rx:92,re:72,g:10,la:-10,ls:30,le:70,...step1}],[1,{hip:0,turn:4,lean:16,look:-4,ra:92,rx:16,re:4,g:80,la:40,ls:40,le:50,lt:44,lk:40,rt:-30,rk:14},S],[1.35,{hip:-28,turn:-50,lean:6,look:70,ra:112,rx:-52,rs:8,re:8,g:88,la:66,ls:24,le:70,lt:40,lk:36,rt:-26,rk:18}]],
 cleave:[[.3,{lean:24,lt:60,lk:90,rt:16,rk:90,ra:60,re:80}],[.72,{y:.62,hip:-20,turn:-12,lean:-28,nod:14,look:24,ra:192,rs:0,rx:6,re:66,g:-16,la:176,lx:12,le:70,lt:46,lk:96,rt:-22,rk:84}],[1,{y:0,hip:4,turn:10,lean:44,nod:-20,look:-10,ra:72,rx:8,rs:0,re:2,g:58,la:66,lx:26,le:10,lt:74,lk:92,rt:-40,rk:40},S],[1.5,{hip:4,turn:12,lean:48,nod:-22,look:-10,ra:64,rx:8,rs:0,re:2,g:56,la:58,lx:26,le:10,lt:74,lk:96,rt:-40,rk:44}]],
 thrust:[[.4,{hip:-52,turn:-34,lean:2,look:78,ra:-24,rs:12,re:112,g:86,la:88,le:12,lt:30,lk:52,rt:-6,rk:62}],[.8,{hip:-58,turn:-38,lean:-2,look:84,ra:-34,rs:12,re:118,g:86,la:94,le:4,lt:32,lk:56,rt:-6,rk:70}],[1,{fwd:.2,hip:32,turn:44,lean:30,look:-62,ra:100,rx:0,rs:0,re:0,g:94,la:-40,ls:26,le:20,lt:70,lk:64,rt:-56,rk:4},S],[1.55,{fwd:.2,hip:32,turn:46,lean:32,look:-64,ra:98,rs:0,re:0,g:94,la:-40,ls:26,le:20,lt:70,lk:66,rt:-56,rk:6}]],
 rise:[[.55,{hip:-34,turn:-40,lean:40,nod:-22,look:62,ra:-30,rs:16,re:14,g:80,la:60,le:80,lt:64,lk:92,rt:8,rk:80}],[1,{y:.12,hip:6,turn:14,lean:4,look:-16,ra:92,rx:4,rs:0,re:0,g:84,la:0,ls:30,le:50,lt:28,lk:16,rt:-26,rk:8,rf:-20},S],[1.4,{y:.34,hip:22,turn:34,lean:-22,nod:-18,look:-44,ra:188,rx:4,rs:0,re:6,g:78,la:-20,ls:36,le:40,lt:14,lk:34,rt:-24,rk:10,rf:-40}]],
 airslash:[[.55,{lean:-22,hip:-20,turn:-20,look:30,ra:190,re:74,g:-16,rs:0,la:80,ls:20,le:60,lt:60,lk:100,rt:-6,rk:96}],[1,{pitch:16,lean:40,turn:18,look:-16,ra:70,re:0,rs:0,g:66,la:-20,ls:30,le:30,lt:52,lk:90,rt:-20,rk:70},S],[2,{pitch:12,lean:40,turn:18,look:-16,ra:52,re:2,rs:0,g:66,la:-20,ls:30,le:30,lt:52,lk:80,rt:-20,rk:60}]],
 windcut:[[.6,{hip:-56,turn:-64,lean:14,look:104,ra:70,rx:-62,rs:20,re:60,g:0,la:60,lx:40,le:70,lt:44,lk:70,rt:0,rk:70}],[1,{hip:36,turn:40,lean:18,look:-66,ra:92,rx:-52,rs:0,re:0,g:84,la:-30,ls:50,le:20,lt:62,lk:62,rt:-48,rk:8},S],[1.5,{hip:48,turn:62,lean:16,look:-88,ra:96,rx:78,rs:0,re:6,g:92,la:-30,ls:54,le:20,lt:62,lk:62,rt:-48,rk:8}]],
 whirl:[[1,{hip:0,turn:0,look:0,lean:8,ra:88,rs:0,rx:-46,re:0,g:88,la:86,lx:-46,le:8,lt:34,lk:50,lo:14,rt:-10,rk:44,ro:20}],[2,{hip:0,turn:0,look:0,lean:8,ra:88,rs:0,rx:-46,re:0,g:88,la:86,lx:-46,le:8,lt:34,lk:50,lo:14,rt:-10,rk:44,ro:20}]],
 // Hammer
 pound:[[.6,{hip:-24,turn:-20,lean:-26,nod:10,look:36,ra:186,rs:0,rx:10,re:58,g:-18,la:178,lx:24,le:62,lt:38,lk:50,rt:-4,rk:40}],[1,{hip:4,turn:10,lean:46,nod:-22,look:-8,ra:78,rs:0,rx:10,re:2,g:38,la:72,lx:26,le:10,lt:70,lk:80,rt:-38,rk:38},S],[1.45,{hip:4,turn:12,lean:50,nod:-24,look:-8,ra:70,rs:0,rx:10,re:2,g:36,la:64,lx:26,le:10,lt:70,lk:84,rt:-38,rk:40}]],
 upswing:[[.55,{hip:-44,turn:-52,lean:34,look:90,nod:-16,ra:-24,rx:-20,rs:24,re:10,g:84,la:36,lx:58,le:30,lt:56,lk:82,rt:6,rk:76}],[1,{hip:10,turn:16,lean:8,look:-22,ra:86,rx:0,rs:0,re:0,g:84,la:84,lx:22,le:8,lt:36,lk:26,rt:-30,rk:10},S],[1.45,{y:.12,hip:34,turn:44,lean:-22,nod:-14,look:-66,ra:172,rx:24,rs:0,re:14,g:70,la:160,lx:10,le:30,lt:24,lk:10,rt:-30,rk:8,rf:-30}]],
 bigpound:[[.25,{lean:30,lt:70,lk:100,rt:20,rk:100,ra:40,re:70}],[.75,{y:1.05,hip:-10,turn:-6,lean:-34,nod:16,look:14,ra:198,rs:0,rx:8,re:70,g:-24,la:192,lx:20,le:72,lt:60,lk:112,rt:-30,rk:104}],[1,{y:0,lean:54,nod:-30,look:0,hip:0,turn:4,ra:76,rs:0,rx:10,re:0,g:27,la:72,lx:24,le:8,lt:92,lk:116,rt:-34,rk:62},S],[1.6,{lean:56,nod:-30,look:0,hip:0,turn:4,ra:72,rs:0,rx:10,re:0,g:27,la:68,lx:24,le:8,lt:92,lk:118,rt:-34,rk:64}]],
 homerun:[[.35,{hip:-60,turn:-66,lean:6,look:112,ra:92,rx:-40,rs:0,re:78,g:-16,la:90,lx:66,le:36,lt:30,lk:46,rt:-6,rk:58}],[.82,{hip:-70,turn:-78,lean:4,look:126,ra:100,rx:-44,rs:0,re:88,g:-22,la:96,lx:74,le:36,lt:40,lk:60,rt:-2,rk:70}],[1,{hip:30,turn:26,lean:18,look:-46,ra:84,rx:-40,rs:0,re:0,g:90,la:86,lx:56,le:16,lt:56,lk:50,rt:-44,rk:8},S],[1.35,{hip:80,turn:66,lean:10,look:-110,ra:100,rx:70,rs:0,re:16,g:96,la:104,lx:-10,le:60,lt:44,lk:40,rt:-36,rk:16}],[1.7,{hip:70,turn:60,lean:8,look:-96,ra:100,rx:66,rs:0,re:24,g:90,la:104,lx:-10,le:64,lt:44,lk:40,rt:-36,rk:20}]],
 airpound:[[.7,{lean:-30,nod:16,ra:196,rs:0,rx:8,re:64,g:-20,la:190,lx:20,le:68,lt:64,lk:112,rt:-20,rk:104}],[1,{pitch:20,hip:0,turn:0,look:0,lean:40,nod:-24,ra:84,rs:0,rx:10,re:0,g:50,la:80,lx:24,le:8,lt:60,lk:100,rt:-20,rk:80},S],[2,{pitch:16,hip:0,turn:0,look:0,lean:46,nod:-24,ra:72,rs:0,rx:10,re:0,g:46,la:68,lx:24,le:8,lt:70,lk:100,rt:-20,rk:70}]],
 quake:[[.3,{lean:34,lt:74,lk:108,rt:22,rk:104,ra:30,re:60}],[.72,{y:1.35,lean:-38,nod:18,hip:0,turn:0,look:0,ra:200,rs:0,rx:8,re:70,g:-26,la:194,lx:20,le:72,lt:62,lk:116,rt:-34,rk:110}],[1,{y:0,lean:58,nod:-34,hip:0,turn:0,look:0,ra:74,rs:0,rx:10,re:0,g:22,la:70,lx:24,le:8,lt:96,lk:122,rt:-32,rk:70},S],[1.7,{lean:60,nod:-34,hip:0,turn:0,look:0,ra:70,rs:0,rx:10,re:0,g:22,la:66,lx:24,le:8,lt:96,lk:124,rt:-32,rk:72}]],
 roar:[[.7,{hip:0,turn:0,look:0,lean:40,nod:26,ra:70,rx:40,rs:0,re:110,g:20,la:70,lx:40,le:120,lt:60,lk:90,rt:0,rk:84}],[1,{hip:0,turn:0,look:0,lean:-26,nod:-34,ra:40,rx:-30,rs:70,re:50,g:40,la:40,lx:-30,ls:74,le:50,lt:30,lk:34,lo:20,rt:-10,rk:34,ro:26},S],[1.7,{hip:0,turn:0,look:0,lean:-30,nod:-38,ra:40,rx:-30,rs:74,re:44,g:40,la:40,lx:-30,ls:78,le:44,lt:30,lk:34,lo:20,rt:-10,rk:34,ro:26}]],
 // Daggers
 stabR:[[.5,{hip:-36,turn:-40,lean:20,look:66,ra:40,rs:20,re:116,g:80}],[1,{hip:14,turn:32,lean:32,nod:-20,look:-36,ra:104,rs:0,rx:0,re:0,g:88,la:10,ls:40,le:90,lt:62,lk:62,rt:-46,rk:12},S],[1.4,{hip:16,turn:36,lean:32,nod:-20,look:-40,ra:100,rs:0,rx:10,re:4,g:88,la:10,ls:40,le:90,lt:62,lk:62,rt:-46,rk:14}]],
 stabL:[[.5,{hip:16,turn:34,lean:20,look:-44,la:40,ls:20,le:116,h:80,lt:62,lk:62,rt:-46,rk:12}],[1,{hip:-26,turn:-36,lean:32,nod:-20,look:56,la:104,ls:0,lx:0,le:0,h:88,ra:6,rs:44,re:90,lt:60,lk:58,rt:-40,rk:16},S],[1.4,{hip:-28,turn:-40,lean:32,nod:-20,look:60,la:100,ls:0,lx:10,le:4,h:88,ra:6,rs:44,re:90,lt:60,lk:58,rt:-40,rk:16}]],
 crossCut:[[.5,{hip:0,turn:0,look:0,lean:4,ra:140,rx:-40,rs:20,re:60,g:40,la:140,lx:-40,ls:20,le:60,h:40,lt:30,lk:50,rt:-10,rk:50}],[1,{hip:0,turn:0,look:0,lean:38,nod:-24,ra:74,rx:34,rs:0,re:6,g:84,la:74,lx:34,ls:0,le:6,h:84,lt:70,lk:76,rt:-46,rk:18},S],[1.45,{hip:0,turn:0,look:0,lean:40,nod:-24,ra:20,rx:0,rs:44,re:10,g:84,la:20,lx:0,ls:44,le:10,h:84,lt:70,lk:78,rt:-46,rk:20}]],
 spinkick:[[.5,{spin:120,hip:0,turn:0,look:0,lean:20,ra:60,re:110,la:60,le:110,rt:30,rk:100,lt:20,lk:40}],[1,{y:.2,spin:-90,hip:0,turn:-20,look:-40,tilt:-26,lean:0,lt:6,lo:96,lk:0,rt:0,rk:14,ro:-6,ra:60,rs:30,re:80,la:-10,ls:50,le:40},S],[1.4,{y:.05,spin:-190,hip:0,tilt:-14,lt:10,lo:70,lk:26,rt:0,rk:20,ra:50,rs:30,re:80,la:0,ls:50,le:40}],[2,{spin:-360}]],
 somersault:[[.5,{lean:36,lt:70,lk:104,rt:30,rk:104,ra:20,re:60,la:20,le:60}],[1,{y:.75,pitch:-120,lean:-14,rt:86,rk:0,lt:30,lk:70,ra:-20,rs:40,re:20,la:-20,ls:40,le:20},S],[1.45,{y:1,pitch:-268,lean:10,rt:70,rk:40,lt:60,lk:90,ra:0,rs:40,la:0,ls:40}],[1.85,{y:.1,pitch:-352,lean:30,lt:60,lk:96,rt:10,rk:90}],[2,{pitch:-360}]],
 dive:[[.5,{lean:-10,ra:160,re:60,g:40,la:160,le:60,h:40,lt:50,lk:100,rt:20,rk:100}],[1,{pitch:44,hip:0,turn:0,look:0,lean:24,nod:-44,ra:112,rx:14,rs:0,re:0,g:90,la:112,lx:14,le:0,h:90,lt:0,lk:50,rt:-30,rk:20},S],[2,{pitch:44,hip:0,turn:0,look:0,lean:24,nod:-44,ra:112,rx:14,rs:0,re:0,g:90,la:112,lx:14,le:0,h:90,lt:0,lk:50,rt:-30,rk:20}]],
 blink:[[.4,{hip:0,turn:0,look:0,lean:16,ra:80,rx:30,re:100,la:80,lx:30,le:100,g:100,h:100}],[.75,{hip:-44,turn:-50,lean:24,look:80,ra:70,rx:-56,rs:10,re:50,g:20,la:50,le:90,lt:54,lk:80,rt:0,rk:76}],[1,{hip:20,turn:34,lean:30,look:-44,ra:88,rx:-34,rs:0,re:0,g:86,la:-20,ls:40,le:40,lt:66,lk:70,rt:-48,rk:12},S],[1.4,{hip:36,turn:60,lean:26,look:-80,ra:74,rx:80,rs:0,re:12,g:92,la:-24,ls:44,le:40,lt:66,lk:70,rt:-48,rk:14}]],
 fan:[[.55,{hip:14,turn:46,lean:14,look:-56,ra:86,rx:96,rs:0,re:80,g:20,la:20,ls:30,le:80}],[1,{hip:-20,turn:-34,lean:18,look:50,ra:92,rx:36,rs:0,re:4,g:60,la:50,le:90,lt:56,lk:56,rt:-40,rk:14},S],[1.4,{hip:-26,turn:-46,lean:16,look:66,ra:94,rx:-52,rs:0,re:8,g:60,la:50,le:90,lt:56,lk:56,rt:-40,rk:14}]],
 // Pistols
 shootR:[[.55,{turn:-10,ra:78,re:40}],[1,{hip:8,turn:22,lean:8,look:-24,ra:93,rs:0,rx:-2,re:0,g:90,la:10,ls:24,le:80,lt:30,lk:26,rt:-20,rk:14},S],[1.2,{hip:4,turn:10,lean:-2,look:-12,ra:122,rs:0,re:20,g:96,la:10,ls:24,le:80,lt:28,lk:26,rt:-20,rk:14}]],
 shootL:[[.55,{turn:20,la:78,le:40}],[1,{hip:-24,turn:-26,lean:8,look:46,la:93,ls:0,lx:-2,le:0,h:90,ra:10,rs:24,re:80,lt:30,lk:26,rt:-20,rk:14},S],[1.2,{hip:-20,turn:-16,lean:-2,look:34,la:122,ls:0,le:20,h:96,ra:10,rs:24,re:80,lt:28,lk:26,rt:-20,rk:14}]],
 shootBoth:[[.55,{hip:0,turn:0,look:0,lean:12,ra:40,re:110,la:40,le:110,lt:36,lk:50,rt:0,rk:50}],[1,{hip:0,turn:0,look:0,lean:10,ra:94,rs:2,re:0,la:94,ls:2,le:0,lt:46,lk:40,rt:-40,rk:12},S],[1.15,{fwd:-.12,hip:0,turn:0,look:0,lean:-20,nod:10,ra:134,rs:14,re:24,la:134,ls:14,le:24,lt:40,lk:26,rt:-34,rk:26}],[1.5,{fwd:-.1,hip:0,turn:0,look:0,lean:-12,ra:120,rs:12,re:30,la:120,ls:12,le:30,lt:40,lk:30,rt:-34,rk:26}]],
 airshot:[[.5,{ra:60,re:60,la:60,le:60,lt:60,lk:100,rt:30,rk:100}],[1,{pitch:18,hip:0,turn:0,look:0,nod:-4,ra:66,re:0,la:66,le:0,lt:56,lk:104,rt:20,rk:96},S],[1.25,{pitch:4,hip:0,turn:0,look:0,ra:92,re:16,la:92,le:16,lt:56,lk:104,rt:20,rk:96}]],
 cannon:[[.5,{hip:0,turn:0,look:0,lean:20,ra:30,re:112,rx:20,la:30,le:112,lx:20,lt:44,lk:72,rt:6,rk:70}],[.85,{hip:0,turn:0,look:0,lean:14,ra:90,rx:18,re:6,la:90,lx:18,le:6,lt:54,lk:62,rt:-34,rk:40}],[1,{hip:0,turn:0,look:0,lean:14,ra:92,rx:18,re:0,la:92,lx:18,le:0,lt:54,lk:62,rt:-34,rk:40},S],[1.12,{fwd:-.5,hip:0,turn:0,look:0,lean:-34,nod:16,ra:150,rs:20,re:20,la:150,ls:20,le:20,lt:64,lk:40,rt:-20,rk:40}],[1.6,{fwd:-.55,hip:0,turn:0,look:0,lean:-20,nod:8,ra:128,rs:20,re:30,la:128,ls:20,le:30,lt:54,lk:44,rt:-22,rk:40}]],
 backflip:[[.8,{lean:30,lt:66,lk:104,rt:36,rk:104,ra:-20,la:-20}],[1.3,{y:1.2,pitch:-150,lean:-10,ra:120,rs:20,la:120,ls:20,lt:40,lk:60,rt:40,rk:60}],[1.7,{y:.8,pitch:-300,lean:20,lt:80,lk:110,rt:60,rk:110,ra:40,la:40}],[2,{pitch:-360}]],
 // Staff
 castR:[[.55,{hip:-34,turn:-40,lean:-2,look:66,ra:70,rs:16,re:96,g:-10,la:78,le:30}],[1,{hip:14,turn:26,lean:18,look:-34,ra:92,rs:0,re:4,g:40,la:-10,ls:34,le:50,...step1},S],[1.4,{hip:14,turn:28,lean:18,look:-36,ra:96,rs:0,re:8,g:44,la:-10,ls:34,le:50,...step1}]],
 castL:[[.55,{hip:22,turn:40,look:-54,ra:88,rx:80,re:60,g:0,la:20,ls:20,le:90}],[1,{hip:-14,turn:-24,lean:14,look:34,ra:92,rx:30,rs:0,re:6,g:60,la:84,ls:10,le:20,lt:44,lk:40,rt:-30,rk:14},S],[1.4,{hip:-22,turn:-38,lean:12,look:54,ra:96,rx:-44,rs:0,re:10,g:64,la:84,ls:10,le:20,lt:44,lk:40,rt:-30,rk:14}]],
 burst:[[.6,{y:.3,hip:0,turn:0,look:0,lean:-18,nod:-10,ra:184,rs:0,re:30,g:10,la:160,ls:20,le:40,lt:30,lk:50,rt:0,rk:50}],[1,{hip:0,turn:0,look:0,lean:34,nod:-18,ra:78,rs:0,re:20,g:10,la:70,ls:50,le:10,lt:66,lk:84,rt:-20,rk:56},S],[1.6,{hip:0,turn:0,look:0,lean:32,nod:-18,ra:76,rs:0,re:22,g:10,la:66,ls:56,le:10,lt:66,lk:86,rt:-20,rk:58}]],
 castAir:[[.55,{lean:-16,ra:176,re:40,g:10,lt:50,lk:100,rt:10,rk:90}],[1,{pitch:14,hip:0,turn:0,look:0,lean:22,ra:70,re:0,rs:0,g:56,la:-20,ls:50,le:20,lt:56,lk:96,rt:0,rk:80},S]],
 meteor:[[.5,{hip:0,turn:0,look:0,lean:16,nod:20,ra:60,re:80,g:-20,la:40,ls:40,le:60,lt:30,lk:50,rt:0,rk:50}],[1,{y:.2,hip:0,turn:0,look:0,lean:-22,nod:-34,ra:182,rs:6,re:0,g:80,la:150,ls:46,le:10,lt:10,lk:20,rt:-10,rk:30,rf:-30,lf:-30},S],[1.7,{y:.26,hip:0,turn:0,look:0,lean:-24,nod:-36,ra:184,rs:6,re:0,g:80,la:154,ls:50,le:10,lt:10,lk:22,rt:-10,rk:34,rf:-30,lf:-30}]],
 frost:[[.6,{y:.35,hip:0,turn:0,look:0,lean:-14,ra:176,rs:0,re:50,g:-10,la:140,ls:60,le:20,lt:40,lk:80,rt:10,rk:80}],[1,{hip:0,turn:0,look:0,lean:40,nod:-16,ra:66,rs:0,re:34,g:6,la:30,ls:84,le:0,lt:90,lk:112,rt:-16,rk:90},S],[1.7,{hip:0,turn:0,look:0,lean:40,nod:-16,ra:66,rs:0,re:34,g:6,la:30,ls:88,le:0,lt:90,lk:114,rt:-16,rk:92}]],
}
// Shared states. Same joints, held rather than timed.
const C={
 guard:{hip:-10,turn:-6,lean:10,nod:12,look:16,ra:98,rx:34,rs:0,re:88,g:100,gr:30,la:94,lx:34,ls:0,le:96,h:100,lt:36,lk:58,rt:-18,rk:56,ro:14},
 dash:{pitch:16,hip:0,turn:0,look:0,lean:38,nod:-34,ra:-54,rs:16,re:20,la:-54,ls:16,le:20,lt:74,lk:74,rt:-56,rk:34,rf:-40},
 up:{hip:0,turn:0,look:0,lean:8,ra:70,rs:40,re:60,la:70,ls:40,le:60,lt:74,lk:104,rt:6,rk:70,rf:-30},
 fall:{hip:0,turn:0,look:0,lean:4,ra:130,rs:40,re:20,la:130,ls:40,le:20,lt:34,lk:58,rt:-14,rk:60,rf:-20,lf:-20},
 land:{hip:0,turn:0,look:0,lean:36,nod:-20,ra:-20,rs:30,re:40,la:30,ls:40,le:20,lt:88,lk:118,rt:8,rk:108},
 hurtA:{hip:-20,lean:-32,turn:46,tilt:12,nod:-30,look:24,ra:30,rx:-20,rs:54,re:40,la:30,ls:60,le:40,lt:36,lk:30,rt:-26,rk:40},
 hurtB:{hip:16,lean:-30,turn:-48,tilt:-12,nod:-28,look:-24,ra:34,rs:60,re:40,la:26,lx:-20,ls:54,le:40,lt:30,lk:36,rt:-30,rk:30},
 gut:{fwd:-.1,hip:0,turn:6,look:0,lean:58,nod:26,ra:60,rs:10,re:70,la:60,ls:10,le:70,lt:40,lk:52,rt:-10,rk:44,lf:10},
 air:{pitch:-62,hip:0,turn:12,look:0,lean:-24,nod:-24,ra:124,rs:44,re:14,la:124,ls:44,le:14,lt:44,lk:34,rt:14,rk:44,rf:-20,lf:-20},
 floor:{pitch:-90,hip:0,turn:0,look:26,lean:-2,nod:0,ra:20,rs:76,re:16,la:24,ls:70,le:30,lt:22,lk:40,rt:4,rk:6,ro:14,rf:-10},
 kip:{pitch:-34,hip:0,turn:0,look:0,lean:46,nod:16,ra:-30,rs:30,re:20,la:-30,ls:30,le:20,lt:100,lk:118,rt:86,rk:120},
 dizzy:{hip:0,turn:0,look:0,lean:16,nod:24,ra:14,rs:16,re:24,la:10,ls:18,le:20,lt:18,lk:28,lo:8,rt:-6,rk:26,ro:12},
 shot:{hip:0,turn:0,look:0,lean:-6,nod:-20,ra:150,rs:50,re:0,la:150,ls:50,le:0,lt:20,lk:30,rt:-10,rk:20},
 cheer:{hip:0,turn:0,look:0,lean:-10,nod:-14,ra:176,rs:16,re:10,g:80,la:60,ls:40,le:100,lt:10,lk:8,rt:-8,rk:10,ro:14,lo:10},
}
const cache=new Map(),straight={jab:'l',cross:'r',rocket:'r',thrust:'r',stabR:'r',stabL:'l',shootR:'r',shootL:'l',castR:'r'}
function compiled(name,st){
 const key=name+st;let a=cache.get(key);if(a)return a
 // Straight attacks travel towards the target however far the body has turned.
 const base=stances[st],arm=straight[name];a=[[0,base,0],...A[name].map(([t,o,e])=>{const v=vec(o,base);if(arm&&t>=1&&t<1.7){const y=v[at.hip]+v[at.turn];if(arm!=='l')v[at.rx]=-y;if(arm!=='r')v[at.lx]=y}return [t,v,e||0]})];const end=a.at(-1);if(end[0]<2)a.push([2,Float32Array.from(base),0])
 cache.set(key,a);return a
}
const held=(name,st)=>{const key='='+name+st;if(!cache.has(key)){const v=vec(C[name],stances[st]);if(st==='fist')v[at.g]=v[at.gr]=v[at.h]=0;cache.set(key,v)}return cache.get(key)}
const mixv=(out,a,b,f)=>{for(let i=0;i<N;i++)out[i]=a[i]+(b[i]-a[i])*f;return out}
const smooth=u=>u*u*(3-2*u),clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// Pose of an attack at time t. m is the move's timing from battle.js.
export function attackPose(out,st,m,t){
 const u=t<m.on?t/m.on:1+(t-m.on)/Math.max(.05,m.d-m.on),k=compiled(m.a,st);let i=0;while(i<k.length-2&&u>=k[i+1][0])i++
 const [t0,a]=k[i],[t1,b,e]=k[i+1],f=clamp((u-t0)/(t1-t0),0,1);mixv(out,a,b,e?f*f*(1.6-.6*f):smooth(f))
 if(m.a==='flurry'&&u>.8&&t<m.d-.25){const c=Math.cos((t-m.hits[0])/.09*Math.PI),r=.5+.5*c;if(t<m.hits.at(-1)-.12){out[at.turn]=c*30;out[at.hip]=c*10;out[at.look]=-c*38;out[at.ra]=94;out[at.re]=(1-r)*118;out[at.la]=94;out[at.le]=r*118;out[at.rx]=-c*40;out[at.lx]=c*40}else{const q=clamp((t-m.hits.at(-1)+.12)/.12,0,1)**2;out[at.turn]=-50+94*q;out[at.hip]=-30+60*q;out[at.look]=70-126*q;out[at.lean]=6+24*q;out[at.ra]=40+56*q;out[at.rx]=-74*q;out[at.re]=120*(1-q);out[at.la]=66;out[at.le]=110}}
 if(m.a==='whirl'){const w=clamp(t-m.on*.4,0,m.d-m.on*.4-.12);out[at.spin]=w*1180;out[at.y]=.1*Math.abs(Math.sin(t*14))}
 if(m.a==='roar'&&u>1)out[at.roll]=Math.sin(t*70)*2.4
 return out
}
// Pose for everything else. o: state name, seconds into it, a seed and the side of the last hit.
export function statePose(out,st,s,t,{seed=0,side=1,tm=0,vy=0,spin=false,land=0,pace=0}={}){
 const base=stances[st],b=Math.sin(t*5.2+seed)
 if(s==='guard'){out.set(held('guard',st));out[at.lean]+=b*1.2;if(st==='gun'){out[at.g]=out[at.h]=0}return out}
 if(s==='dash')return out.set(held('dash',st)),out
 if(s==='jump'){mixv(out,held('up',st),held('fall',st),smooth(clamp((5-vy)/11,0,1)));return out}
 if(s==='drop')return out.set(held('fall',st)),out
 if(s==='hurt'){const k=held(seed%3===2?'gut':side>0?'hurtA':'hurtB',st);return mixv(out,base,k,clamp(tm/.16,0,1))}
 if(s==='air'||s==='ko'||s==='out'){out.set(held('air',st));out[at.pitch]=spin?-62-t*430:-62-clamp(t*40,0,34)+clamp(vy,-6,8)*3;out[at.ra]+=Math.sin(t*17)*18;out[at.la]+=Math.cos(t*15)*18;out[at.lt]+=Math.sin(t*13)*14;out[at.rt]-=Math.sin(t*13)*14;return out}
 if(s==='down')return out.set(held('floor',st)),out
 if(s==='rise'){const u=clamp(1-tm/.36,0,1);return u<.5?mixv(out,held('floor',st),held('kip',st),smooth(u*2)):mixv(out,held('kip',st),base,smooth(u*2-1))}
 if(s==='stun'){out.set(held('dizzy',st));out[at.roll]=Math.sin(t*5)*7;out[at.tilt]=Math.sin(t*5+1)*10;out[at.look]=Math.sin(t*5+2)*24;return out}
 if(s==='ice')return out.set(held('hurtA',st)),out
 if(s==='cheer'){out.set(held('cheer',st));out[at.y]=Math.abs(Math.sin(t*6))*.22;out[at.lt]+=Math.abs(Math.sin(t*6))*20;out[at.lk]+=Math.abs(Math.sin(t*6))*34;return out}
 // Ready stance with a boxer's bounce.
 out.set(base);const q=st==='hammer'||st==='staff'?.5:1;out[at.lk]+=b*5*q;out[at.lt]+=b*2.5*q;out[at.rk]+=b*5*q;out[at.rt]+=b*2*q;out[at.lean]+=b*1.6;out[at.ra]+=b*3;out[at.la]-=b*3
 if(land>0)mixv(out,Float32Array.from(out),held('land',st),smooth(clamp(land/.14,0,1)))
 return out
}
/* ---------- Joint angles to bones ---------- */
const E=new T.Euler,M=()=>new T.Matrix4,tr=M(),ro=M(),inv=M()
function pivot(out,x,y,z,rx,ry=0,rz=0,order='YXZ'){E.set(rx*D,ry*D,rz*D,order);ro.makeRotationFromEuler(E);tr.makeTranslation(x,y,z);inv.makeTranslation(-x,-y,-z);return out.copy(tr).multiply(ro).multiply(inv)}
const groups={hips:[0,1,2,3,35,36,37,38,39,40,41,42],chest:[4,7,8,9,13,14,15,16,20,22,23,24],head:[12,43,44,45,46,47]}
const probes=[['rf',.08,0,.03],['rf',.12,0,-.22],['lf',-.08,0,.05],['lf',-.12,0,-.13],['hips',0,.45,.12],['chest',0,.8,.15],['head',0,1.05,.19],['head',0,1.33,0],['rh',.21,.42,.03],['lh',-.21,.42,.03]]
const scratch=M(),pt=new T.Vector3
// A reusable skeleton. solve() fills matrices in the costume's own space, where the fighter faces -z and stands 1.4 tall.
export class Rig{
 constructor(){this.m={};for(const k of ['root','hips','chest','head','ru','rh','lu','lh','rt','rk','rf','lt','lk','lf'])this.m[k]=M();this.bones=[];const m=this.m,set=(l,x)=>l.forEach(i=>this.bones[i]=x)
  for(const k in groups)set(groups[k],m[k]);set([19],m.ru);set([27,29,31],m.rh);set([21],m.lu);set([28,30,32],m.lh);set([5],m.rt);set([10],m.rk);set([17,25],m.rf);set([6],m.lt);set([11],m.lk);set([18,26],m.lf);for(let i=0;i<48;i++)this.bones[i]??=m.hips}
 arms(v){
  const m=this.m,g=n=>v[at[n]]
  E.set(-g('pitch')*D,g('spin')*D,g('roll')*D,'YXZ');ro.makeRotationFromEuler(E);tr.makeTranslation(0,.55+this.lift+g('y'),-g('fwd'));inv.makeTranslation(0,-.55,0);m.root.copy(tr).multiply(ro).multiply(inv)
  m.hips.multiplyMatrices(m.root,pivot(scratch,0,.55,0,0,g('hip')))
  m.chest.multiplyMatrices(m.hips,pivot(scratch,0,.64,0,-g('lean'),g('turn'),g('tilt'),'XYZ'))
  m.ru.multiplyMatrices(m.chest,pivot(scratch,.13,.85,.02,g('ra'),g('rx'),g('rs')));m.rh.multiplyMatrices(m.ru,pivot(scratch,.2,.7,.05,g('re')))
  m.lu.multiplyMatrices(m.chest,pivot(scratch,-.13,.85,.02,g('la'),-g('lx'),-g('ls')));m.lh.multiplyMatrices(m.lu,pivot(scratch,-.2,.7,.05,g('le')))
 }
 // ground: 1 keeps the lowest point of the body on the floor, 0 lets it float.
 solve(v,ground=1){
  const m=this.m,g=n=>v[at[n]];this.lift=0;this.arms(v)
  m.head.multiplyMatrices(m.chest,pivot(scratch,0,.9,0,-g('nod'),g('look')))
  const leg=(t,k,f,s,a,o,b,c)=>{const auto=clamp((b-a)*.85,-46,48);m[t].multiplyMatrices(m.hips,pivot(scratch,s*.08,.57,0,a,0,s*o));m[k].multiplyMatrices(m[t],pivot(scratch,s*.08,.35,-.02,-b));m[f].multiplyMatrices(m[k],pivot(scratch,s*.085,.1,-.03,c||auto))}
  leg('rt','rk','rf',1,g('rt'),g('ro'),g('rk'),g('rf'));leg('lt','lk','lf',-1,g('lt'),g('lo'),g('lk'),g('lf'))
  if(ground>0){let low=9;for(const [k,x,y,z] of probes)low=Math.min(low,pt.set(x,y,z).applyMatrix4(m[k]).y);low-=g('y');const d=-low*ground;this.lift=d;tr.makeTranslation(0,d,0);for(const k in m)m[k].premultiply(tr)}
  return this
 }
}
// Undo of the hands' own idle placement, so grips can be given in the same space as the poses.
const rests=new WeakMap,row=(b,i,out)=>{const o=i*16;return out.set(b[o],b[o+1],b[o+2],b[o+3],b[o+4],b[o+5],b[o+6],b[o+7],b[o+8],b[o+9],b[o+10],b[o+11],0,0,0,1)}
// Idle and run clips blended, then the fight pose laid on top. Row major, like the clips.
export function overlay(clips,nb,time,run,rig,weight,out){
 const stride=16*nb,read=(c,i,t)=>{const x=t*30%(c.length/stride),a=Math.floor(x)*stride,b=(a+stride)%c.length,f=x%1;return c[a+i]+(c[b+i]-c[a+i])*f}
 const r=run>.01?clips[1]:null
 for(let i=0;i<stride;i++){if(i%16>11){out[i]=i%16===15?1:0;continue}const v=read(clips[0],i,time);out[i]=r?v+(read(r,i,time*1.3)-v)*run:v}
 if(weight>.01)for(let b=0;b<nb;b++){
  const e=rig.bones[b].elements,o=b*16,c0=[out[o],out[o+4],out[o+8]],c1=[out[o+1],out[o+5],out[o+9]],c2=[out[o+2],out[o+6],out[o+10]],c3=[out[o+3],out[o+7],out[o+11]]
  for(let k=0;k<3;k++){const a=e[k],d=e[k+4],f=e[k+8],n0=a*c0[0]+d*c0[1]+f*c0[2],n1=a*c1[0]+d*c1[1]+f*c1[2],n2=a*c2[0]+d*c2[1]+f*c2[2],n3=a*c3[0]+d*c3[1]+f*c3[2]+e[k+12],q=o+k*4
   if(weight>=1){out[q]=n0;out[q+1]=n1;out[q+2]=n2;out[q+3]=n3}else{out[q]+=(n0-out[q])*weight;out[q+1]+=(n1-out[q+1])*weight;out[q+2]+=(n2-out[q+2])*weight;out[q+3]+=(n3-out[q+3])*weight}}
 }
 let q=rests.get(clips);if(!q)rests.set(clips,q=[29,30].map(i=>row(clips[0],i,new T.Matrix4).invert()));out.rest=q
 return out
}
// Where a weapon sits. hand: +1 right, -1 left. bone: the hand's matrix, from overlay() or from the rig. Weapons are modelled along +y.
const grip=new T.Matrix4
export function weaponAt(out,bone,v,hand){
 const g=v[at[hand>0?'g':'h']],r=v[at.gr]*hand;E.set((-90-g)*D,r*D,0,'YXZ');grip.makeRotationFromEuler(E).setPosition(hand*.215,.5,.02)
 return out.copy(bone).multiply(grip)
}
export const handBone=(buf,hand,out)=>row(buf,hand>0?29:30,out).multiply(buf.rest[hand>0?0:1])
export {A as attacks,C as states,at as joint}
