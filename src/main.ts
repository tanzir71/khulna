import './district/ui/pixel.css'
import './host/style.css'
import {standalone} from './host/standalone'
import {Game} from './district/game'
import {setup} from './district/ui/kit'
async function start(){
 setup()
 const s=standalone(),game=new Game()
 await Promise.all([game.load(s.host),document.fonts.load('700 18px "Anek Bangla"')])
 document.querySelector('#overlay')!.replaceChildren()
 game.enter({lon:0,lat:0},'start')
 s.run(game)
}
start().catch(e=>{console.error(e);document.querySelector('#loading')!.textContent='Could not open the farm. Check the connection and enable WebGL 2, then reload.'})
