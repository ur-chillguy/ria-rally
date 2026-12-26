// Background music. Every game has a tune of its own, written out below and rendered once into a loop by
// the browser's own synthesiser, so it costs nothing while playing. All of it is original.
const semis={c:0,d:2,e:4,f:5,g:7,a:9,b:11},root={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11}
const read=text=>{const out=[];let d=1;for(const w of text.trim().split(/\s+/)){if(w==='|')continue;const [p,l]=w.split(':');if(l)d=+l;if(p==='r'){out.push([null,d]);continue}const m=/^([a-g])(#?)(\d)$/.exec(p);out.push([12*(+m[3]+1)+semis[m[1]]+(m[2]?1:0),d])}return out}
const chord=n=>{const m=/^([A-G]#?)(m?)$/.exec(n),r=root[m[1]];return [r,m[2]?3:4]}
const hz=m=>440*2**((m-69)/12)
// lead: melody voice. a/b: two eight-bar halves with their chords. Drum, bass, comp and arp rows are sixteenth steps.
// Bass letters: R root, 5 fifth, 8 octave, 3 third, 4 fourth, 7 seventh. form: which half, melody voice, octave shift, what plays.
export const tunes={
 pulau:{bpm:114,swing:.12,a:['e5:.5 g5 r g5 a5 g5 e5 c5 | a4:.5 c5 r c5 d5:1 c5 | e5:.5 g5 r g5 a5 g5 e5 g5 | d5:1.5 e5:.5 d5:1 r | e5:.5 g5 r g5 c6 b5 a5 g5 | a5:.5 a5 r f5 a5:1 g5 | g5:.5 f5 e5 d5 b4 d5 f5 e5 | c5:1.5 g4:.5 c5:1 r','C F C G C F G C'],b:['a5:1 a5:.5 g5 f5:1 a5 | g5:1 g5:.5 f5 e5:1 c5 | f5:.5 e5 f5 a5 c6:1 a5 | g5:3 r:1 | a5:1 a5:.5 g5 f5:1 a5 | g5:.5 e5 c5 e5 g5:1 e5 | d5:.5 e5 d5 b4 g4:1 b4 | d5:2 r:.5 g4 a4 b4','F C F C F C G G'],
  drums:{kick:'x.......x..o....',rim:'....x.......x...',shaker:'o-x-o-x-o-x-o-x-',conga:'......x.....x.xo'},bass:['R.....5.R...5.8.','upright'],comp:['..x..xx...x..xx.','uke',.16],form:[['a','marimba',0],['b','steel',0],['a','whistle',12],['b','marimba',0]]},
 kumpul:{bpm:126,swing:.06,a:['b4:.5 d5 g5 d5 b4:1 d5 | e5:.5 g5 e5 d5 b4:1 r | c5:.5 e5 g5 e5 c5:1 e5 | d5:.5 e5 f#5 e5 d5:1 r | b4:.5 d5 g5 d5 b5:1 g5 | e5:.5 g5 b5 g5 e5:1 r | c6:.5 b5 a5 g5 e5:1 g5 | a5:1.5 g5:.5 f#5:1 r','G Em C D G Em C D'],b:['g5:1 e5:.5 g5 c6:1 g5 | a5:.5 f#5 d5 f#5 a5:2 | b5:1 a5:.5 f#5 d5:1 f#5 | g5:.5 e5 b4 e5 g5:2 | e5:.5 e5 g5 e5 c5:1 e5 | f#5:.5 f#5 a5 f#5 d5:1 f#5 | g5:.5 a5 b5 d6 b5:1 g5 | a5:3 r:1','C D Bm Em C D G D'],
  drums:{kick:'x...x...x...x...',clap:'....x.......x...',shaker:'--x---x---x---x-',tamb:'..x...x...x...x.'},bass:['R..R..8.R..5..8.','pluck'],comp:['x..x..x.....x.x.','uke',.18],form:[['a','whistle',12],['b','marimba',0],['a','steel',0],['b','brass',0]]},
 podium:{bpm:128,a:['g4:.5 g4:.25 g4 c5:1 e5 g5 | a5:1.5 g5:.5 f5:1 a5 | g5:.5 f5 g5 a5 b5:1 g5 | c6:3 r:1 | c6:1 b5:.5 a5 e5:1 a5 | a5:.5 g5 f5 a5 c6:1 a5 | b5:.5 a5 g5 b5 d6:1 b5 | c6:1 g5:.5 g5 c6:1 r','C F G C Am F G C'],
  drums:{kick:'x...x...x...x...',snare:'....x.......x.xx',hat:'..x...x...x...x.',crash:'x...............................................................................................................................'},bass:['R.8.R.8.R.8.R.8.','synth'],comp:['..x...x...x...x.','brass',.2],arp:['0123210301232103','bell',12],form:[['a','brass',0],['a','saw',0]]},
 laga:{bpm:150,a:['e5:.5 e5 r e5:.25 g5 e5:.5 d5 b4:1 | e5:.5 e5 r e5:.25 g5 a5:.5 g5 e5:1 | g5:.5 g5 r g5:.25 a5 g5:.5 e5 c5:1 | d5:.5 e5 f#5 a5 f#5:1 d5 | e5:.5 e5 r e5:.25 g5 e5:.5 d5 b4:1 | b5:1 a5:.5 g5 a5 g5 e5:1 | c5:.5 e5 g5 c6 b5:1 g5 | f#5:.5 g5 f#5 d#5 b4:1 r','Em Em C D Em Em C B'],b:['a5:1.5 b5:.5 c6:1 b5:.5 a5 | g5:1.5 a5:.5 b5:2 | a5:.5 c6 b5 a5 g5 a5 e5:1 | f#5:2 b5 | c6:1 b5:.5 a5 g5:1 e5 | d6:1 c6:.5 b5 a5:1 f#5 | e5:.5 g5 b5 e6 d6 b5 g5 b5 | a5:.5 f#5 d#5 f#5 b5:2','Am Em Am B C D Em B'],
  drums:{kick:'x.xx..x.x.xx..x.',snare:'....x.......x..o',hat:'x.x.x.x.x.x.x.x.',tom:'..............xx'},bass:['RR.RR.RRRR.RR.8R','gritty'],comp:['x.xx..x.x.xx..x.','crunch',.13],form:[['a','lead',0],['b','lead',0],['a','brass',0],['b','lead',0]]},
 ngebut:{bpm:162,a:['a5:.75 a5 g5:.5 a5 c6 a5 g5 | f5:.75 f5 e5:.5 f5 a5 f5 e5 | g5:.75 g5 f5:.5 g5 b5 g5 d5 | e5:1.5 g#5:.5 b5:1 g#5 | a5:.75 a5 g5:.5 a5 c6 e6 d6 | c6:.75 a5 f5:.5 a5:1 c6 | b5:.75 g5 d5:.5 g5:1 b5 | a5:3 r:1','Am F G E Am F G Am'],b:['c6:1 a5:.5 c6 f6:1 e6:.5 c6 | d6:1 b5:.5 d6 e6:1 d6:.5 b5 | b5:1 g5:.5 b5 e6:1 d6:.5 b5 | c6:1.5 b5:.5 a5:2 | a5:.5 c6 a5 f5 a5:1 c6 | b5:.5 d6 b5 g5 b5:1 d6 | e6:1 d6:.5 c6 g5:1 c6 | b5:2 g#5','F G Em Am F G C E'],
  drums:{kick:'x...x...x...x...',snare:'....x.......x...',hat:'x.xxx.xxx.xxx.xx',open:'..x...x...x...x.'},bass:['..RR..RR..RR..R8','synth'],comp:['x..x..x..x..x.x.','stab',.1],arp:['0121032101210321','square',12],form:[['a','saw',0],['b','saw',0],['a','square',0],['b','saw',0]]},
 bom:{bpm:132,a:['a4:.5 r c5 r e5 r d#5 e5 | b4:.5 r d5 r g#5 r f5 e5 | a5:.5 r e5 r c5 r b4 a4 | g#4:.5 b4 e5 b4 g#4:1 r | d5:.5 r f5 r a5 r g#5 a5 | e5:.5 r c5 r e5 r d#5 e5 | b4:.5 c5 b4 a#4 b4 d5 c5 b4 | a4:1 e5:.5 e5 a4:1 r','Am E Am E Dm Am E Am'],b:['c5:.25 c5 c5:.5 f5 c5 a4:1 c5 | g5:.5 e5 c5 e5 g5:1 r | f5:.25 f5 f5:.5 a5 f5 d5:1 f5 | e5:.5 c5 a4 c5 e5:1 r | d5:.5 d#5 e5 f5 f#5 g5 g#5 a5 | e5:1 r:.5 e5 c5:1 a4 | g#4:.5 a4 b4 c5 d5 d#5 e5 g#5 | b5:1 r:.5 b5 e5:1 r','F C Dm Am Dm Am E E'],
  drums:{kick:'x.....x.x.......',rim:'x.x...x.x.x...x.',hat:'..x...x...x...x.',block:'x...............x.x.x...........'},bass:['R...5...R...5...','tuba'],comp:['..x...x...x...x.','pizz',.1],form:[['a','pizz',0],['b','clarinet',0],['a','clarinet',0],['b','pizz',12]]},
 meriam:{bpm:114,a:['d5:.75 d5:.25 g5:1 g5:.75 a5:.25 b5:1 | a5:.75 a5:.25 f#5:1 d5:2 | d5:.75 d5:.25 g5:1 b5:.75 a5:.25 g5:1 | a5:3 r:1 | c6:.75 c6:.25 b5:1 a5:.75 g5:.25 e5:1 | b5:.75 b5:.25 a5:1 g5:.75 d5:.25 b4:1 | a5:.5 a5 f#5 a5 d6:1 c6:.5 a5 | g5:1 d5:.5 d5 g5:1 r','G D G D C G D G'],b:['e5:1 g5:.5 f#5 e5:1 b4 | d5:1 f#5:.5 e5 d5:1 b4 | e5:1 g5:.5 a5 g5:1 e5 | f#5:1 a5 d6 r | b5:1 g5:.5 f#5 e5:1 g5 | a5:1 e5:.5 d5 c5:1 e5 | d5:.5 e5 f#5 g5 a5 b5 c6 a5 | d6:1 d5:.5 d5 d5:1 r','Em Bm C D Em Am D D'],
  drums:{kick:'x.......x.......',snare:'x..xx.xxx..xx.x-x..xx.xxx..xxxxx',crash:'x...............................................................................................................................',hat:'....x.......x...'},bass:['R...5...R...5...','tuba'],comp:['....x.......x...','brass',.16],form:[['a','brass',0],['b','clarinet',0],['a','flute',12],['b','brass',0]]},
 harta:{bpm:124,a:['e5:.5 f5 g#5 f5 e5:1 b4 | a5:.5 g#5 f5 g#5 a5:1 c6 | b5:.5 a5 g#5 a5 g#5 f5 e5:1 | d5:.5 f5 e5 d5 f5:1 a5 | b5:.25 a5 g#5 a5 b5:.5 e5 g#5:1 b5 | c6:.5 b5 a5 g#5 a5:1 f5 | f5:.5 e5 d5 e5 f5 g#5 a5 f5 | e5:2 r:1 b4:.5 d5','E F E Dm E F Dm E'],b:['a5:1 c6:.5 b5 a5:1 e5 | a5:.5 b5 c6 d6 e6:2 | d6:.5 c6 b5 a5 c6:1 a5 | b5:.5 a5 g#5 f5 e5:2 | e5:.5 a5 c6 a5 e5:1 c5 | f5:.5 a5 d6 a5 f5:1 d5 | g#5:.5 b5 d6 b5 g#5 f5 e5 d5 | e5:1 e5:.5 f5 g#5:1 b5','Am Am F E Am Dm E E'],
  drums:{kick:'x..x..x.x.......',conga:'..x..x..x.xo.xox',tamb:'x...x...x...x...',clap:'....x.......x...'},bass:['R..R..R.5..5..8.','pluck'],comp:['x.......x..x....','oud',.3],form:[['a','oud',0],['b','flute',0],['a','reed',0],['b','oud',0]]},
 warung:{bpm:184,swing:.3,a:['e5:.5 g5 c6 g5 a5:1 g5 | c#5:.5 e5 g5 e5 a5:1 r | f5:.5 a5 d6 a5 f5:1 d5 | b4:.5 d5 f5 d5 g5:1 r | e5:.5 d#5 e5 g5 c6:1 a5 | g5:.5 e5 c#5 e5 a5:1 g5 | f5:.5 e5 d5 f5 a5:1 f5 | g5:.5 b5 d6 b5 g5:1 r','C A Dm G C A Dm G'],b:['a5:1 c6:.5 a5 f5:1 a5 | a5:.5 g#5 a5 c6 d6:1 c6 | g5:1 c6:.5 g5 e5:1 g5 | c#6:.5 a5 g5 e5 c#5:1 r | f#5:.5 a5 c6 a5 d6:1 a5 | f#5:.5 g5 a5 c6 a5:1 f#5 | g5:.5 a5 b5 d6 b5:1 g5 | f5:.5 e5 d5 b4 g4:1 r','F F C A D D G G'],
  drums:{ride:'x...x.x.x...x.x.',rim:'....x.......x...',kick:'x.......x.......'},bass:['R...3...5...7...','upright'],comp:['....x.......x...','uke',.1],form:[['a','clarinet',0],['a','accordion',0],['b','clarinet',0],['a','marimba',0]]},
 samba:{bpm:132,a:['d5:.5 g5 r g5 b5 a5 g5 r | e5:.5 g5 r g5 b5:1 g5 | c6:.5 b5 r a5 e5 a5 c6 r | a5:.5 f#5 r d5 f#5:1 a5 | b5:.5 b5 r a5 g5 a5 b5 r | e5:.5 g5 r b5 e6:1 b5 | c6:.5 a5 r e5 c5 e5 a5 r | f#5:.5 a5 c6 a5 f#5:1 d5','G Em Am D G Em Am D'],b:['e5:1 g5:.5 c6 r c6 b5 a5 | f#5:1 a5:.5 d6 r d6 c6 a5 | b5:1 f#5:.5 b5 r b5 a5 f#5 | g5:2 e5:1 r | e5:.5 e5 g5 g5 c6 c6 e6:1 | d6:.5 d6 a5 a5 f#5 f#5 d5:1 | b5:.5 a5 g5 a5 b5 d6 b5:1 | a5:2 r','C D Bm Em C D G D'],
  drums:{surdo:'x...X...x...X...',agogo:'x.x.o.oo.x.x.oo.',shaker:'xoxxxoxxxoxxxoxx',snare:'x--x--x-x-x--x--',clap:'................................x...x...x.x.x...'},bass:['R..5R..5R..5R.8.','upright'],comp:['x..x..x..x..x...','uke',.12],form:[['a','brass',0],['b','whistle',12],['a','accordion',0],['b','brass',0]]},
 pantai:{bpm:138,a:['f#5:.5 a5 r a5 b5:1 a5 | f#5:.5 a5 r d6 b5:1 a5 | g5:.5 b5 r b5 d6:1 b5 | a5:1.5 b5:.5 a5:2 | f#5:.5 a5 r a5 b5:1 a5 | d6:.5 b5 r b5 f#5:1 b5 | b5:.5 a5 g5 a5 b5:1 g5 | a5:1 e5:.5 e5 a5:1 r','D D G A D Bm G A'],b:['d5:.5 g5 b5 g5 d6:1 b5 | c#6:.5 a5 e5 a5 c#6:2 | d6:.5 a5 f#5 a5 d6:1 a5 | b5:.5 f#5 d5 f#5 b5:2 | g5:.5 a5 b5 d6 b5:1 g5 | e5:.5 a5 c#6 a5 e5:1 c#5 | d5:.5 f#5 a5 d6 a5:1 f#5 | e5:3 r:1','G A D Bm G A D A'],
  drums:{kick:'x..x....x.x.....',snare:'....x..x....x...',hat:'x.x.x.x.x.x.x.x.',tom:'..............................xx'},bass:['R.R.5.5.8.8.5.5.','pluck'],comp:['..x...x...x...x.','surf',.14],form:[['a','surf',0],['b','organ',0],['a','whistle',12],['b','surf',0]]},
 tenis:{bpm:126,a:['a5:1 c6:.5 a5 r g5 a5:1 | b5:1 d6:.5 b5 r a5 g5:1 | g5:1 b5:.5 g5 r e5 g5:1 | a5:.5 g5 e5 g5 a5:2 | c6:1 a5:.5 c6 r a5 f5:1 | d6:1 b5:.5 d6 r b5 g5:1 | e6:.5 d6 c6 g5 e5:1 g5 | c6:3 r:1','F G Em Am F G C C'],b:['f5:.5 a5 c6 a5 f5:1 a5 | g5:.5 b5 d6 b5 g5:1 b5 | e5:.5 g5 b5 g5 e5:1 g5 | c6:1.5 b5:.5 a5:2 | d6:1 c6:.5 a5 f5:1 a5 | b5:1 a5:.5 g5 d5:1 g5 | c6:.5 g5 e5 g5 c6 d6 e6 g5 | d6:2 b5','Dm G C Am Dm G C G'],
  drums:{kick:'x...x...x...x...',clap:'....x.......x...',open:'..x...x...x...x.',shaker:'x-o-x-o-x-o-x-o-'},bass:['R..R..8...R.5.8.','synth'],comp:['x..x..x...x..x..','piano',.22],form:[['a','piano',0],['b','flute',12],['a','bell',0],['b','saw',0]]},
 basket:{bpm:94,swing:.16,a:['a4:.5 c5 r:.25 d5 e5:.5 d5 c5 a4:1 | e5:.5 g5 r:.25 a5 g5:.5 e5:1 r | d5:.5 f5 r:.25 a5 f5:.5 d5:1 c5 | b4:.5 d5 e5 g#4 b4:1 r | a4:.5 c5 r:.25 d5 e5:.5 d5 c5 a4:1 | c6:.5 a5 r:.25 g5 a5:.5 e5:1 r | a5:.5 g5 f5 e5 c5:1 f5 | e5:1.5 d5:.5 b4:1 r','Am Am Dm E Am Am F E'],b:['c5:1 f5:.5 a5 c6:1 a5 | b5:.5 a5 g5 d5 g5:2 | e5:.5 g5 b5 g5 e5:1 d5 | c5:.5 d5 e5 g5 a5:2 | a5:.5 r a5 g5 f5:1 a5 | b5:.5 r b5 a5 g5:1 b5 | c6:.5 b5 a5 g5 e5 d5 c5 d5 | e5:3 r:1','F G Em Am F G Am E'],
  drums:{kick:'x..x..x...x..o..',snare:'....x..-.-..x..-',hat:'x-xxx-xxx-xxx-x.',scratch:'..............x.................'},bass:['R..R..3.4.R...7.','gritty'],comp:['..x....x..x.....','organ',.12],form:[['a','clav',0],['b','flute',0],['a','brass',0],['b','clav',0]]},
 neon:{bpm:112,a:['b5:1.5 g5:.5 e5:1 g5 | c6:1.5 g5:.5 e5:2 | b5:1.5 d5:.5 g5:1 b5 | a5:3 r:1 | b5:1.5 g5:.5 e6:1 b5 | c6:1 b5:.5 a5 g5:2 | a5:1 b5:.5 c6 b5:1 a5 | f#5:1.5 d#5:.5 b5:2','Em C G D Em C Am B'],b:['e6:1 d6:.5 b5 g5:1 b5 | d6:1 a5:.5 f#5 a5:2 | b5:1 f#5:.5 d5 f#5:1 b5 | g5:1 e5:.5 g5 b5:2 | c6:.5 b5 g5 e5 c6:1 b5 | a5:.5 f#5 d5 f#5 a5:1 d6 | e6:2 b5 | d#6:2 b5','C D Bm Em C D Em B'],
  drums:{kick:'x...x...x...x...',gate:'....x.......x...',hat:'x.x.x.x.x.x.x.xx'},bass:['R.R.R.R.R.R.R.R.','synth'],comp:['x...............','pad',2],arp:['0120312001203120','square',12],form:[['a','saw',0],['b','saw',0],['a','bell',0],['b','saw',0]]},
 rintang:{bpm:170,a:['c5:.5 c5 e5 g5 r g5 e5:1 | d5:.5 d5 g5 b5 r b5 g5:1 | c6:.5 b5 a5 e5 r e5 a5:1 | f5:.5 a5 c6 a5 f5:1 r | e5:.5 g5 c6 g5 r e5 g5:1 | b5:.5 a5 g5 d5 r d5 g5:1 | a5:.5 a5 g5 f5 e5 f5 a5:1 | g5:1 g5:.5 a5 b5:1 r','C G Am F C G F G'],b:['a5:1 a5 c6:.5 a5 f5:1 | g5:1 g5 c6:.5 g5 e5:1 | a5:1 a5 c6:.5 a5 f5:1 | b5:1 g5:.5 b5 d6:2 | e6:.5 d6 c6 a5 e5:1 a5 | b5:.5 a5 g5 e5 b4:1 e5 | f5:.5 g5 a5 c6 a5 g5 f5 a5 | b5:1 g5 d6 r','F C F G Am Em F G'],
  drums:{kick:'x.......x.x.....',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',tamb:'..x...x...x...x.'},bass:['R...3...5...3...','pluck'],comp:['..x...x...x...x.','surf',.07],form:[['a','brass',0],['b','organ',0],['a','whistle',12],['b','brass',0]]},
 hantu:{bpm:144,a:['d5:.5 d5 f5 d5 a5:1 g#5 | a5:.5 g5 f5 e5 d5:2 | a#5:.5 a#5 a5 g5 f5:1 d5 | c#5:.5 e5 a5 e5 c#5:2 | d5:.5 d5 f5 d5 a5:1 d6 | a#5:.5 a5 g5 d5 a#5:2 | a5:.5 g5 e5 c#5 e5 g5 a#5 a5 | d5:1 a5:.5 a5 d5:1 r','Dm Dm A# A Dm Gm A Dm'],b:['g5:2 a#5:1 a5:.5 g5 | f5:2 a5 | a#5:1 d6 a#5 g5 | a5:3 r:1 | d6:1 a#5:.5 d6 f6:1 d6 | c6:1 a5:.5 c6 f5:2 | g5:.5 a5 a#5 g5 d5:1 g5 | a5:.5 a#5 a5 g#5 a5:2','Gm Dm Gm A A# F Gm A'],
  drums:{kick:'x..x..x.x..x....',snare:'....x.......x..x',hat:'x.x.x.x.x.x.x.x.',block:'..........x...x.'},bass:['R.R.5.5.R.R.8.5.','pluck'],comp:['....x.......x...','surf',.2],form:[['a','surf',0],['b','theremin',0],['a','organ',0],['b','theremin',0]]},
 bambu:{bpm:98,a:['e5:1.5 f5:.5 e5:1 b4 | a4:1 b4:.5 c5 e5:2 | f5:1 e5:.5 c5 b4:1 c5 | b4:3 r:1 | e5:1 a5:.5 b5 a5:1 f5 | e5:.5 f5 e5 c5 a4:2 | f5:1 a5 f5:.5 e5 c5:1 | b4:.5 c5 b4 a4 b4:2','Am Am F E Am F Dm E'],b:['a5:.5 a5 b5 c6 b5:1 a5 | f5:.5 a5 f5 e5 c5:2 | e5:.5 e5 f5 a5 b5:1 a5 | b5:3 r:1 | a5:1 f5:.5 a5 d6:1 a5 | c6:1 b5:.5 a5 e5:2 | f5:.5 e5 c5 e5 f5:1 a5 | e5:3 r:1','Am F Am E Dm Am F E'],
  drums:{taiko:'x.....x.x.x.....x.....x.x.xxx.x.',block:'....x.......x...',shaker:'..-...-...-...-.',gong:'x...............................................................'},bass:['R.......R...5...','upright'],comp:['x...............','koto',.7],arp:['0.2.1.3.2.1.0.2.','koto',0],form:[['a','flute',0],['b','koto',0],['a','koto',0],['b','flute',0]]},
 padang:{bpm:120,swing:.08,a:['f#5:.5 r a5 r d6:1 a5 | b5:.5 r f#5 r b5:1 a5 | g5:.5 b5 d6 b5 g5:1 b5 | a5:1.5 g5:.5 e5:1 r | f#5:.5 r a5 r d6:1 e6 | d6:.5 b5 f#5 b5 d6:1 b5 | b5:.5 a5 g5 a5 b5:1 d6 | c#6:1 e5:.5 a5 c#6:1 r','D Bm G A D Bm G A'],b:['b5:1 a5:.5 g5 d5:1 g5 | c#6:1 b5:.5 a5 e5:1 a5 | a5:1 c#6:.5 a5 f#5:1 a5 | d6:1.5 c#6:.5 b5:2 | g5:.5 a5 b5 d6 b5:1 g5 | a5:.5 b5 c#6 e6 c#6:1 a5 | d6:1 a5:.5 f#5 a5:1 d6 | c#6:2 a5:1 r','G A F#m Bm G A D A'],
  drums:{kick:'x.....x.x.....x.',rim:'...x..x...x..x..',shaker:'x-o-x-o-x-o-x-o-',tamb:'....x.......x...'},bass:['R.....5.5.....R.','upright'],comp:['x..x..x..x..x...','piano',.2],form:[['a','flute',12],['b','bell',0],['a','accordion',0],['b','flute',12]]},
 mancing:{bpm:84,swing:.14,a:['c5:1 a4:.5 c5 f5:1 e5:.5 c5 | e5:1.5 c5:.5 a4:2 | d5:1 a#4:.5 d5 f5:1 d5 | e5:1.5 d5:.5 c5:1 r | a5:1 f5:.5 a5 c6:1 a5 | f5:1.5 d5:.5 a4:2 | a#4:.5 d5 g5 d5 a#4:1 d5 | c5:3 r:1','F Am A# C F Dm Gm C'],b:['f5:1 d5:.5 f5 a#5:1 f5 | g5:1 e5:.5 g5 c6:2 | c6:1 a5:.5 e5 a5:1 c6 | a5:2 f5:1 d5 | d5:.5 f5 a#5 f5 d5:1 f5 | e5:.5 g5 c6 g5 e5:1 g5 | a5:1 g5:.5 f5 c5:1 f5 | g5:3 r:1','A# C Am Dm A# C F C'],
  drums:{kick:'........x.......',rim:'........x.......',hat:'x.o.x.o.x.o.x.o.',conga:'...x..........xo'},bass:['R..R..5...R.5.3.','upright'],comp:['....x.......x...','organ',.14],form:[['a','steel',0],['b','flute',0],['a','whistle',12]]},
}
// Which tune belongs to which game, in the order of the games list.
export const tuneOf=['laga','ngebut','bom','meriam','harta','warung','samba','pantai','tenis','basket','neon','rintang','hantu','bambu','padang','mancing',null]
/* ---------- Instruments ---------- */
function band(c,out,noise){
 const env=(g,at,a,d,v,hold=.5)=>{g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+a);g.gain.setTargetAtTime(v*hold,at+a,d*.25);g.gain.setTargetAtTime(0,at+Math.max(a,d*.86),.035)}
 const pluck=(g,at,d,v)=>{g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.004);g.gain.exponentialRampToValueAtTime(.0005,at+d)}
 const osc=(type,f,at,end,to,det=0)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(at);o.stop(end);return o}
 const filt=(type,f,q,to)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b}
 const amp=to=>{const g=c.createGain();g.gain.value=0;g.connect(to);return g}
 const shaper=(k,to)=>{const w=c.createWaveShaper(),a=new Float32Array(513);for(let i=0;i<513;i++){const x=i/256-1;a[i]=Math.tanh(x*k)}w.curve=a;w.connect(to);return w}
 const vib=(o,at,end,rate,depth,wait=.12)=>{const l=c.createOscillator(),g=c.createGain();l.frequency.value=rate;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(depth,at+wait+.15);l.connect(g).connect(o.detune);l.start(at);l.stop(end)}
 const air=(at,d,v,f,q,type,to)=>{const s=c.createBufferSource(),g=amp(to),b=filt(type,f,q,g);s.buffer=noise;s.loop=true;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0004,at+d);s.connect(b);s.start(at,(at*7.3)%1.5);s.stop(at+d+.02);return b}
 const crunchy=shaper(5,filt('lowpass',3400,.6,out)),dirt=shaper(2.4,out)
 const V={
  marimba(f,at,d,v){const g=amp(out);pluck(g,at,.55,v*.5);osc('sine',f,at,at+.6,g);const h=amp(out);pluck(h,at,.12,v*.2);osc('sine',f*3.93,at,at+.14,h);air(at,.02,v*.12,2400,1,'bandpass',out)},
  steel(f,at,d,v){for(const [k,a,l] of [[1,.34,.7],[2,.2,.5],[3.01,.1,.35],[4.2,.05,.2]]){const g=amp(out);pluck(g,at,l,v*a);osc('sine',f*k,at,at+l+.05,g,k>1?6:0)}},
  whistle(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.03,d,v*.26,.85);const o=osc('sine',f,at,e,g);o.frequency.setValueAtTime(f*.94,at);o.frequency.exponentialRampToValueAtTime(f,at+.05);vib(o,at,e,5.6,22);const b=air(at,Math.max(.06,d),v*.035,f,12,'bandpass',out);b.frequency.value=f},
  flute(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.045,d,v*.3,.8);const o=osc('sine',f,at,e,g);vib(o,at,e,5,16);const h=amp(out);env(h,at,.05,d,v*.09,.7);osc('triangle',f*2,at,e,h);air(at,.09,v*.1,f*1.6,2,'bandpass',out)},
  clarinet(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.03,d,v*.24,.75);const b=filt('lowpass',f*4.5,.7,g),o=osc('square',f,at,e,b);vib(o,at,e,5.4,10)},
  reed(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.02,d,v*.2,.8);const b=filt('bandpass',f*3.2,1.4,g),o=osc('sawtooth',f,at,e,b);o.frequency.setValueAtTime(f*.96,at);o.frequency.exponentialRampToValueAtTime(f,at+.07);vib(o,at,e,6.2,26)},
  accordion(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.035,d,v*.12,.9);const b=filt('lowpass',f*6,.5,g);osc('sawtooth',f,at,e,b,-7);osc('sawtooth',f,at,e,b,8);osc('square',f*2,at,e,b)},
  organ(f,at,d,v){const e=at+d+.2;for(const [k,a] of [[1,.15],[2,.09],[3,.06],[4,.03]]){const g=amp(out);env(g,at,.008,d,v*a,.95);vib(osc('sine',f*k,at,e,g),at,e,6.4,9,.02)}},
  brass(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.03,d,v*.17,.7);const b=filt('lowpass',f*2,1,g);b.frequency.setValueAtTime(f*1.6,at);b.frequency.linearRampToValueAtTime(f*6.5,at+.06);b.frequency.setTargetAtTime(f*3.4,at+.07,.1);osc('sawtooth',f,at,e,b,-6);osc('sawtooth',f,at,e,b,7);osc('sawtooth',f/2,at,e,b)},
  saw(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.008,d,v*.11,.8);const b=filt('lowpass',f*7,.8,g);for(const k of [-13,0,12]){const o=osc('sawtooth',f,at,e,b,k);if(!k)vib(o,at,e,5.6,12)}},
  lead(f,at,d,v){const e=at+d+.2,g=amp(crunchy);env(g,at,.006,d,v*.26,.8);const o=osc('sawtooth',f,at,e,g);osc('sawtooth',f,at,e,g,9);vib(o,at,e,6,24,.16)},
  square(f,at,d,v){const g=amp(out);env(g,at,.004,d,v*.09,.6);osc('square',f,at,at+d+.2,filt('lowpass',f*6,.6,g))},
  bell(f,at,d,v){for(const [k,a,l] of [[1,.24,1],[2,.1,.7],[4.02,.06,.3],[6.8,.03,.14]]){const g=amp(out);pluck(g,at,l,v*a);osc('sine',f*k,at,at+l+.03,g)}},
  piano(f,at,d,v){const l=Math.max(.35,d*1.4),g=amp(out);pluck(g,at,l,v*.26);const b=filt('lowpass',f*6,.4,g);b.frequency.setTargetAtTime(f*2,at,.12);osc('triangle',f,at,at+l,b);osc('sawtooth',f,at,at+l,b,3);const h=amp(out);pluck(h,at,.08,v*.06);osc('sine',f*5.1,at,at+.1,h)},
  uke(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.16,d*1.6),v*.3);const b=filt('lowpass',f*5,1,g);b.frequency.setTargetAtTime(f*1.6,at,.05);osc('triangle',f*2,at,at+.6,b);osc('sawtooth',f*2,at,at+.6,b,4)},
  pizz(f,at,d,v){const g=amp(out);pluck(g,at,.2,v*.42);const b=filt('lowpass',f*4,1.5,g);b.frequency.setTargetAtTime(f*1.2,at,.03);osc('sawtooth',f,at,at+.24,b);osc('triangle',f,at,at+.24,g)},
  oud(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.3,d*1.3),v*.3);const b=filt('lowpass',f*8,3,g);b.frequency.setTargetAtTime(f*2,at,.06);osc('sawtooth',f,at,at+1,b);osc('sawtooth',f*2,at,at+1,b,8);air(at,.015,v*.2,3000,.8,'bandpass',out)},
  koto(f,at,d,v){const g=amp(out);pluck(g,at,1.1,v*.3);const b=filt('lowpass',f*9,2,g);b.frequency.setTargetAtTime(f*1.8,at,.09);const o=osc('sawtooth',f,at,at+1.15,b);o.frequency.setValueAtTime(f*1.03,at);o.frequency.exponentialRampToValueAtTime(f,at+.05);osc('triangle',f*2,at,at+1.15,b);air(at,.012,v*.22,4200,.8,'bandpass',out)},
  clav(f,at,d,v){const g=amp(out);pluck(g,at,Math.min(.4,d*1.1+.08),v*.26);const b=filt('bandpass',f*3,1.2,g);b.frequency.setTargetAtTime(f*1.6,at,.06);osc('square',f,at,at+.45,b);osc('sawtooth',f,at,at+.45,b,6)},
  surf(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.22,d*1.5),v*.3);const t=c.createGain();t.gain.value=.75;t.connect(g);const l=c.createOscillator(),m=c.createGain();l.frequency.value=11;m.gain.value=.25;l.connect(m).connect(t.gain);l.start(at);l.stop(at+1.2);const b=filt('lowpass',f*7,1.6,t);b.frequency.setTargetAtTime(f*2.4,at,.07);osc('sawtooth',f,at,at+1.2,b);osc('triangle',f,at,at+1.2,b)},
  theremin(f,at,d,v){const e=at+d+.25,g=amp(out);env(g,at,.07,d,v*.24,.95);const o=osc('sine',f,at,e,g);o.frequency.setValueAtTime((V.last||f),at);o.frequency.exponentialRampToValueAtTime(f,at+.09);V.last=f;vib(o,at,e,6.4,42,.05)},
  stab(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.14,d*1.2),v*.13);const b=filt('lowpass',f*8,1,g);osc('sawtooth',f*2,at,at+.4,b,-9);osc('sawtooth',f*2,at,at+.4,b,9)},
  crunch(f,at,d,v){const g=amp(crunchy);pluck(g,at,d*1.5+.06,v*.3);osc('sawtooth',f/2,at,at+.5,g,-5);osc('sawtooth',f/2,at,at+.5,g,6)},
  pad(f,at,d,v){const e=at+d+.6,g=amp(out);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v*.09,at+.25);g.gain.setTargetAtTime(0,at+d,.16);const b=filt('lowpass',1500,.5,g);osc('sawtooth',f,at,e,b,-10);osc('sawtooth',f,at,e,b,10)},
 }
 const B={
  upright(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.3,d*1.3),v*.62);osc('triangle',f,at,at+1,g);osc('sine',f,at,at+1,g);air(at,.02,v*.1,900,1,'bandpass',out)},
  pluck(f,at,d,v){const g=amp(out);pluck(g,at,Math.max(.2,d*1.1),v*.5);const b=filt('lowpass',f*7,2,g);b.frequency.setTargetAtTime(f*2,at,.05);osc('sawtooth',f,at,at+.8,b);osc('sine',f,at,at+.8,g)},
  synth(f,at,d,v){const g=amp(out);env(g,at,.004,d*.9,v*.42,.7);const b=filt('lowpass',f*9,4,g);b.frequency.setTargetAtTime(f*3,at,.05);osc('sawtooth',f,at,at+d+.2,b);osc('square',f/2,at,at+d+.2,b)},
  gritty(f,at,d,v){const g=amp(dirt);env(g,at,.004,d*.9,v*.34,.75);const b=filt('lowpass',f*6,1.5,g);osc('sawtooth',f,at,at+d+.2,b);osc('sine',f,at,at+d+.2,g)},
  tuba(f,at,d,v){const e=at+d+.2,g=amp(out);env(g,at,.03,Math.min(d,.26),v*.6,.7);const b=filt('lowpass',f*5,.8,g);osc('sawtooth',f,at,e,b);osc('sine',f,at,e,g)},
 }
 const drop=(at,a,b,d,v,type='sine')=>{const g=amp(out);pluck(g,at,d,v);const o=osc(type,a,at,at+d+.02,g);o.frequency.setValueAtTime(a,at);o.frequency.exponentialRampToValueAtTime(b,at+d*.6)}
 const D={
  kick(at,v){drop(at,155,44,.26,.95*v);air(at,.012,.3*v,3200,.8,'bandpass',out)},
  snare(at,v){air(at,.17,.5*v,2100,.6,'bandpass',out);air(at,.1,.2*v,6500,.6,'highpass',out);drop(at,240,150,.1,.32*v,'triangle')},
  gate(at,v){air(at,.3,.55*v,1700,.5,'bandpass',out);drop(at,210,120,.16,.4*v,'triangle')},
  clap(at,v){for(const k of [0,.011,.023])air(at+k,.03,.4*v,1500,1.3,'bandpass',out);air(at+.03,.16,.32*v,1400,1,'bandpass',out)},
  hat(at,v){air(at,.035,.22*v,8600,.8,'highpass',out)},open(at,v){air(at,.13,.2*v,7800,.8,'highpass',out)},
  ride(at,v){air(at,.22,.1*v,9000,.6,'highpass',out);drop(at,3300,3260,.2,.03*v,'square')},
  shaker(at,v){air(at,.05,.13*v,6400,1.2,'bandpass',out)},tamb(at,v){air(at,.09,.15*v,9200,2,'bandpass',out);drop(at,7400,7300,.05,.03*v,'square')},
  crash(at,v){air(at,1.5,.3*v,6000,.4,'highpass',out);air(at,.5,.2*v,3200,.5,'bandpass',out)},
  rim(at,v){drop(at,1750,1100,.035,.3*v,'triangle');air(at,.02,.2*v,2600,1.5,'bandpass',out)},
  block(at,v){drop(at,1180,1120,.07,.36*v,'triangle')},agogo(at,v){const f=v>.7?1370:920;drop(at,f,f*.99,.16,.16*v,'square');drop(at,f*1.51,f*1.5,.1,.08*v,'square')},
  conga(at,v){const f=v>.7?330:215;drop(at,f*1.2,f,.17,.55*v);air(at,.02,.16*v,1800,1,'bandpass',out)},
  tom(at,v){drop(at,190,82,.26,.7*v)},surdo(at,v){drop(at,v>1?96:78,v>1?58:46,.42,Math.min(1,v)*.95);air(at,.02,.1,900,1,'bandpass',out)},
  taiko(at,v){drop(at,128,52,.55,1*v);air(at,.05,.4*v,620,.7,'bandpass',out)},
  gong(at,v){for(const [f,a] of [[92,.34],[139,.2],[221,.12],[307,.07]])drop(at,f,f*.985,2.6,a*v)},
  scratch(at,v){const b=air(at,.12,.4*v,900,4,'bandpass',out);b.frequency.setValueAtTime(700,at);b.frequency.linearRampToValueAtTime(3400,at+.06);b.frequency.linearRampToValueAtTime(900,at+.12)},
 }
 return {V,B,D}
}
const cloud=(c,sec,fall)=>{const n=Math.round(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*fall)}return b}
export const lengthOf=S=>S.form.length*32*60/S.bpm
// Every note of a tune, as [part, kind, voice, pitch, length, loudness, start].
export function score(S){
 const list=[],add=(...e)=>{list.push(e)}
 const q=60/S.bpm,s16=q/4,at=step=>{const e=step/4,b=Math.floor(e),f=e-b,w=S.swing||0;return (b+(f<.5?f*(1+w):.5*(1+w)+(f-.5)*(1-w)))*q}
 S.form.forEach(([half,voice,shift],n)=>{
  const [text,chords]=S[half],from=n*128,ch=chords.split(' ').map(chord);let b=0
  for(const [m,d] of read(text)){if(m!=null){const t=at(from+b*4);add(0,'V',voice,hz(m+shift),Math.max(.09,(at(from+(b+d)*4)-t)*.94),b%1?.86:1,t)}b+=d}
  for(let i=0;i<128;i++){
   const [r,third]=ch[i>>4],t=at(from+i),say=(row,k=i)=>row[k%row.length]
   const bs=say(S.bass[0]);if(bs&&bs!=='.'){let k=1;while(k<8&&say(S.bass[0],i+k)==='.'&&(i+k)%16)k++;const off={R:0,8:12,5:7,3:third,4:5,7:10}[bs],base=28+((r+8)%12);add(1,'B',S.bass[1],hz(base+off),k*s16*.92,i%16?.86:1,t)}
   if(say(S.comp[0])==='x'){const base=52+((r+8)%12),tones=S.comp[1]==='crunch'?[0,7,12]:[0,third,7,12].map(k=>base+k>69?k-12:k);tones.forEach((k,j)=>add(2,'V',S.comp[1],hz(base+k),S.comp[1]==='pad'?q*3.8:S.comp[2],i%8===4?1:.82,t+j*(S.comp[1]==='uke'?.012:0)))}
   const a=S.arp&&say(S.arp[0]);if(a&&a!=='.'){const k=[0,third,7,12][+a];add(3,'V',S.arp[1],hz(48+r+S.arp[2]+k),s16*.9,.7,t)}
   for(const name in S.drums){const x=say(S.drums[name],from+i);if(x&&x!=='.')add(4,'D',name,0,0,{x:1,X:1.15,o:.6,'-':.34}[x],t)}
  }
  // A small fill leads into the next part.
  if(!S.drums.taiko&&!S.drums.ride&&S.bpm>90)for(let j=0;j<4;j++)add(4,'D','tom',0,0,.35+j*.13,at(from+124+j))
 })
 return list
}
// Parts sit side by side: melody left of centre, chords right, drums and bass in the middle. [pan, level, room]
const desk=[[-.16,1,.34],[0,.95,0],[.34,.8,.2],[-.42,.5,.35],[.05,.8,.07]],long={gong:2.7,crash:1.6,taiko:.65}
const Off=()=>window.OfflineAudioContext||window.webkitOfflineAudioContext
const breathe=()=>new Promise(r=>setTimeout(r))
const roll=c=>new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p?.catch?.(no)})
// Renders a tune into a buffer that loops without a seam: the ringing end is folded back onto the start.
// Each different note is played once, a handful at a time, and then laid out as often as the tune asks for it.
// Booking the whole tune at once would keep thousands of waiting nodes busy and take longer than listening to it.
export async function render(name,rate=32000){
 const S=tunes[name],n=Math.round(lengthOf(S)*rate),tail=Math.round(1.6*rate),kinds=new Map,list=score(S);let slide=0
 for(const e of list){const last=e[2]==='theremin'?slide||e[3]:0;if(last)slide=e[3];const key=[e[1],e[2],e[3].toFixed(1),e[4].toFixed(2),e[5].toFixed(2),last.toFixed(1)].join();let k=kinds.get(key);if(!k)kinds.set(key,k={e,last,sec:e[1]==='D'?long[e[2]]||.5:Math.max(e[4]+.75,1.3),pcm:null});e.k=k}
 const all=[...kinds.values()].sort((a,b)=>a.sec-b.sec),each=6,groups=[];for(let i=0;i<all.length;i+=each)groups.push(all.slice(i,i+each))
 const hum=new Float32Array(rate*2);for(let i=0;i<hum.length;i++)hum[i]=Math.random()*2-1
 const worker=async()=>{for(let g;g=groups.shift();){
  const C=Off(),c=new C(1,Math.ceil(g.reduce((a,k)=>a+k.sec,0)*rate)+g.length,rate),noise=c.createBuffer(1,hum.length,rate);noise.getChannelData(0).set(hum);let t=0
  for(const k of g){const [,kind,voice,f,d,v]=k.e,b=band(c,c.destination,noise);k.from=Math.ceil(t*rate);t=k.from/rate;if(k.last)b.V.last=k.last;if(kind==='D')b.D[voice](t,v);else b[kind][voice](f,t,d,v);t+=k.sec}
  const pcm=(await roll(c)).getChannelData(0);for(const k of g){let end=Math.min(pcm.length,k.from+Math.floor(k.sec*rate));while(end>k.from+1&&Math.abs(pcm[end-1])<2e-4)end--;k.pcm=pcm.slice(k.from,end)}
 }}
 await Promise.all([worker(),worker(),worker(),worker()])
 const total=n+tail,lanes=desk.map(()=>new Float32Array(total));let work=0
 for(const e of list){const p=e.k.pcm,a=lanes[e[0]],from=Math.round(e[6]*rate),m=Math.min(p.length,a.length-from);for(let i=0;i<m;i++)a[from+i]+=p[i];if((work+=m)>3e6){work=0;await breathe()}}
 // Room and levelling, in four stretches side by side. Each starts early enough for the room to have filled.
 const C=Off(),warm=Math.round(1.5*rate),size=Math.ceil(total/4),mix=[new Float32Array(total),new Float32Array(total)];let room=null,home=null
 const stretch=async from=>{
  const lead=Math.min(from,warm),len=Math.min(size,total-from),c=new C(2,lead+len,rate);home=home||c;room=room||cloud(c,1.3,5.5)
  const out=c.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=3.5;out.attack.value=.004;out.release.value=.12;out.connect(c.destination)
  const wet=c.createConvolver();wet.buffer=room;const back=c.createGain();back.gain.value=.5;wet.connect(back).connect(out)
  desk.forEach(([pan,level,send],i)=>{const s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():c.createGain(),b=c.createBuffer(1,lead+len,rate);b.getChannelData(0).set(lanes[i].subarray(from-lead,from+len));s.buffer=b;g.gain.value=level;if(p.pan)p.pan.value=pan;s.connect(g).connect(p).connect(out);if(send){const r=c.createGain();r.gain.value=send;p.connect(r).connect(wet)}s.start()})
  const b=await roll(c);for(const k of [0,1]){mix[k].set(b.getChannelData(k).subarray(lead),from);await breathe()}
 }
 await Promise.all([0,1,2,3].map(i=>stretch(i*size)))
 const loop=home.createBuffer(2,n,rate);let peak=0,sum=0
 for(let k=0;k<2;k++){const a=mix[k],b=loop.getChannelData(k);b.set(a.subarray(0,n));for(let i=0;i<tail;i++)b[i]+=a[n+i];for(let i=0;i<n;i++){const x=b[i];if(x>peak)peak=x;else if(-x>peak)peak=-x;sum+=x*x;if(i%400000===399999)await breathe()}}
 // Same loudness for every tune.
 const gain=Math.min(.95/peak,.15/Math.sqrt(sum/n/2));for(let k=0;k<2;k++){const b=loop.getChannelData(k);for(let i=0;i<n;i++)b[i]*=gain;await breathe()}
 return loop
}
