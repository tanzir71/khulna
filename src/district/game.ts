import type {DistrictModule,Host,LonLat,Door} from '../district'
import {type Place,type World,type Point,openWorld} from './world/world'
import {act,newFarm,passTime,cropState,type Farm,type Bed} from './farm/farm'
import {Walker} from './sim/walk'
import {View} from './render/view'
import {Hud} from './ui/hud'
import {label} from './ui/kit'
import {CLOCK,CROPS,SEED,VIEW,WALK} from './tuning'
export class Game implements DistrictModule {
 readonly id='khulna' as const
 readonly name={en:'Khulna',bn:'খুলনা'} as const
 bounds={west:89.2,east:89.7,north:23.02,south:22.28}
 doors:Door[]=[]
 host!:Host;world!:World;farm!:Farm;home!:Place['home'];place!:Place;hud!:Hud
 p=new Walker();view=new View(this)
 who='woman';seed='jonaki-4821';score=0;streak=1;water=0;source='pond'
 clock=0;panel='';message='';noticeS=0;today=innerWidth>900&&innerHeight>610
 bed?:Bed;target?:Point;destination='';a='Today';b='Store';nextUi=0
 structures:{at:Point,w:number,d:number}[]=[]
 async load(host:Host){
 this.host=host;this.world=await openWorld(host.assets.url('khulna/world/'))
 this.place=this.world.place('sahas');const h=this.home=this.place.home
 this.structures=[h.house,h.kitchen,h.coop,h.duckhouse]
 this.p.warp([h.house.at[0],h.house.at[1]+h.house.d/2+1])
 this.clock=Math.floor(host.clock.now())
 this.farm=newFarm({seed:this.seed,home:h,season:host.clock.season?.()||'monsoon'})
 const crop=this.farm.beds[1].crop!;crop.age=crop.nextAt
 this.guide(this.farm.beds[1].at,'Pick '+label(crop.k).toLowerCase())
 this.hud=new Hud(this)
 await this.view.init()
 host.events.emit('district:ready')
 }
 enter(at:LonLat,from:string){if(from!=='start')this.p.warp(this.world.geo.toGame(at.lon,at.lat));this.hud.draw()}
 contains(at:LonLat){const [x,z]=this.world.geo.toGame(at.lon,at.lat);return !this.view.w.out(x,z)}
 save(){return {farm:this.farm,p:this.p,score:this.score,water:this.water}}
 restore(data:unknown){const {p,...rest}=data as ReturnType<Game['save']>;Object.assign(this,rest);Object.assign(this.p,p);this.view.dirty=true}
 leave(){const [lon,lat]=this.world.geo.toLonLat(this.p.x,this.p.z);return {lon,lat}}
 dispose(){this.view.dispose();this.host.uiRoot.replaceChildren()}
 render(alpha:number){return this.view.draw(alpha)}
 zoom():number{return this.panel==='bed'?VIEW.bedM:VIEW.homeM}
 note(s:string){this.message=s;this.noticeS=3;this.nextUi=0}
 guide(p:Point,t:string){this.target=p;this.destination=t;this.panel='';this.nextUi=0}
 get ghat(){return this.p.distance(this.home.pond.ghat)<4}
 get canFill(){return this.ghat||this.view.w.edge(this.p.x,this.p.z)>-1.5&&this.p.wet<=1}
 find(){
 const p=this.p
 this.place=this.world.places.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)/a.r<Math.hypot(b.x-p.x,b.z-p.z)/b.r?a:b)
 this.bed=undefined
 let best=WALK.reachM
 for(const b of this.farm.beds){const d=p.distance(b.at);if(d<best){this.bed=b;best=d}}
 const st=this.bed?cropState(this.bed):''
 this.a=st==='ready'||st==='overgrown'?'Pick':this.bed?'Bed':this.canFill?'Fill kolshi':'Today'
 this.b=this.bed?(this.water?'Water':'Inspect'):'Store'
 }
 step(dt:number){
 const {host,farm:f,p}=this,input=host.input
 this.noticeS-=dt
 const elapsed=Math.floor(host.clock.now())-this.clock
 if(elapsed>0){
 this.clock+=elapsed
 const season=host.clock.season?.()||f.season
 if(season!==f.season)this.view.dirty=true
 const day=f.day;passTime(f,elapsed,{season})
 if(f.day!==day||Math.abs(f.minute-CLOCK.sun[season][0])<1)this.view.dirty=true
 }
 if(!this.panel)p.move(dt,this.view.w,input,false,1,this.structures)
 else {p.prevX=p.x;p.prevZ=p.z;p.speed=0}
 this.find()
 for(const k of ['today','chart','act','second','pause','jobs','release','lamp','bell'])if(input.pressed(k))this.action(k)
 this.view.tick(dt)
 this.nextUi-=dt
 if(this.nextUi<=0){this.hud.draw();this.nextUi=.15}
 }
 action(key:string):void{
 const {p,farm:f,home:h,bed:b,host}=this
 this.nextUi=0
 const [k,id]=key.split('/')
 if(k==='close'||(k==='pause'&&this.panel)){this.panel='';return}
 if(k==='today'){this.today=!this.today;this.panel='';return}
 if(k==='chart'){this.panel=this.panel==='chart'?'':'chart';return}
 if(k==='guide'){
 if(id==='pond')this.guide(h.pond.ghat,'Fill the kolshi')
 else if(id==='home')this.guide(h.yard.at,'Home')
 else if(id==='board')this.guide(this.world.place('dumuria').board,'Dumuria')
 else {const row=f.beds.find(q=>q.id===id);if(row)this.guide(row.at,row.crop?label(row.crop.k):'Bed '+id)}
 this.today=false;return
 }
 if(k==='store'){this.panel='store';return}
 if(k==='second'){if(this.panel){this.panel='';return}
 if(!b)return this.action('store')
 if(this.water)return this.action('water')
 this.panel='bed';return}
 if(k==='act'){
 if(this.panel){this.panel='';return}
 if(b){if(this.a==='Pick')return this.action('pick');this.panel='bed';return}
 if(this.canFill){
 const pond=this.ghat||(Math.abs(p.x-h.pond.at[0])<=h.pond.w/2+2&&Math.abs(p.z-h.pond.at[1])<=h.pond.d/2+2)
 if(pond&&f.pond.level<.08)return this.note('Pond too low')
 this.water=1;this.source=pond?'pond':'canal';p.pose=.65
 this.note('15 L · '+this.source);this.guide(f.beds[1].at,'Water a bed');return
 }
 return this.action('today')
 }
 if(!b)return
 if(k==='pick'){
 const got=act.harvest(f,b.id)
 if(!got)return
 this.score+=Math.round(got.n*10);this.note('Picked '+got.n+' '+got.unit+' · '+label(got.k));this.guide(h.pond.ghat,'Fill the kolshi')
 }else if(k==='water'){
 if(!this.water)return this.guide(h.pond.ghat,'Fill the kolshi')
 if(!act.water(f,b.id,this.source))return this.note('Pond too low')
 this.water--;this.note('Watered bed '+b.id);this.target=undefined
 }else if(k==='weed'){act.weed(f,b.id);this.note('Weeds cleared')}
 else if(k==='sow'){
 if(!CROPS[id]||!host.wallet.spend(SEED.price,'Seed'))return this.note('Need Tk '+SEED.price)
 if(!act.sow(f,b.id,id)){host.wallet.add(SEED.price,'Unused seed');return}
 this.note(label(id)+' sown')
 }else return
 p.pose=.65;this.view.dirty=true;this.panel=''
 }
}

