const PLAYER_KEY='ccsh-escape-player-id'
const PLAYER_NAME_KEY='ccsh-escape-player-name'

function playerId(){
  let value=''
  try{value=localStorage.getItem(PLAYER_KEY)||''}catch{}
  if(!value){value=globalThis.crypto?.randomUUID?.()||`p-${Date.now()}-${Math.random().toString(36).slice(2)}`;try{localStorage.setItem(PLAYER_KEY,value)}catch{}}
  return value
}

export function savedPlayerName(){try{return localStorage.getItem(PLAYER_NAME_KEY)||''}catch{return ''}}
export function savePlayerName(value){try{localStorage.setItem(PLAYER_NAME_KEY,String(value||'').trim().slice(0,18))}catch{}}

export function createMultiplayer({onChange,onSnapshot,onError}){
  const id=playerId()
  let room=null,players=[],timer=0,busySession=null,session=0,lastError='',lastPosition={x:0,z:0},getGameState=()=>null
  function view(){return {id,room,players,host:Boolean(room&&room.hostPlayerId===id),connected:Boolean(room),peerCount:players.length}}
  function changed(){onChange(view())}
  async function request(body){
    const response=await fetch('./api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,playerId:id})})
    const data=await response.json().catch(()=>({}))
    if(!response.ok)throw new Error(data.error||`多人服務錯誤 (${response.status})`)
    return data
  }
  function consume(data){
    if(data.room){room=data.room;players=data.players||[];changed();onSnapshot?.(data)}
  }
  async function enter(action,values){
    const result=await request({action,...values})
    session++;lastError=''
    room={code:result.code,hostPlayerId:result.hostPlayerId,gameState:{phase:'idle'}}
    players=[];changed();startPolling();return room
  }
  async function create(name){return enter('create',{name})}
  async function join(code,name){return enter('join',{code:String(code||'').trim().toUpperCase(),name})}
  function setPosition(x,z,floor=0){lastPosition={x,z,floor}}
  function startPolling(stateReader){
    getGameState=stateReader||getGameState
    if(timer)clearInterval(timer)
    const pollSession=session
    const poll=async()=>{
      const current=room
      if(!current||pollSession!==session||busySession===pollSession)return
      busySession=pollSession
      try{
        const data=await request({action:'tick',code:current.code,x:lastPosition.x,z:lastPosition.z,floor:lastPosition.floor,
          ...(view().host&&getGameState()?.phase&&getGameState().phase!=='idle'?{gameState:getGameState()}: {})})
        if(pollSession!==session||room!==current)return
        lastError='';consume(data)
      }catch(error){
        if(pollSession===session&&room===current&&lastError!==error.message){lastError=error.message;onError?.(error)}
      }finally{if(busySession===pollSession)busySession=null}
    }
    poll();timer=setInterval(poll,650)
  }
  async function leave(){
    if(timer)clearInterval(timer);timer=0
    const current=room;session++;lastError='';room=null;players=[];changed()
    if(current)try{await request({action:'leave',code:current.code})}catch(error){onError?.(error)}
  }
  return {id,create,join,leave,setPosition,startPolling,get room(){return room},get players(){return players},get host(){return view().host},get connected(){return Boolean(room)},view}
}
