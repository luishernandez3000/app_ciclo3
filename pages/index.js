import {useEffect,useState} from 'react'
import {createClient} from '@supabase/supabase-js'
import Head from 'next/head'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
let client

export default function Home(){
  const [status,setStatus]=useState('Conectando…')
  const [manual,setManual]=useState('')
  const [logged,setLogged]=useState(false)
  useEffect(()=>{
    if(!url || !key){
      setStatus('Acceso cerrado. Falta configurar Supabase.')
      return
    }
    client ??= createClient(url,key,{auth:{flowType:'pkce'}})
    let generation=0
    const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{
      if(event==='TOKEN_REFRESHED') return
      const id=++generation
      setManual('')
      setLogged(Boolean(session))
      if(!session){
        setStatus('Accede con tu cuenta autorizada.')
        return
      }
      setStatus('Abriendo el manual…')
      setTimeout(async()=>{
        try{
          const {data,error}=await client.storage.from('faro-private').download('manual.html')
          if(error) throw error
          const html=await data.text()
          if(id===generation) setManual(html)
        }catch{
          if(id===generation) setStatus('Manual no disponible. Verifica tu acceso con el administrador.')
        }
      },0)
    })
    return ()=>{generation++;subscription.unsubscribe()}
  },[])
  async function login(){
    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/'}})
    if(error)setStatus('No se pudo iniciar sesión.')
  }
  return <>
    <Head><title>Faro · Manual de procesos</title></Head>
    {manual ? <header>Faro · Agentes<button onClick={()=>client.auth.signOut()}>Salir</button></header> :
      <main><small>FARO / CUSTOMER SERVICE</small><h1>Manual de procesos</h1>
      <p role="status">{status}</p>
      {logged ? <button onClick={()=>client.auth.signOut()}>Cerrar sesión</button> :
        url && key && <button onClick={login}>Continuar con Google</button>}</main>}
    {manual && <iframe title="Manual de procesos" sandbox="allow-scripts" srcDoc={manual}/>}
    <style jsx global>{`
      body{margin:0;background:#eef4f7;color:#14354a;font:16px system-ui}
      main{max-width:410px;margin:16vh auto;padding:36px;background:white;border-radius:20px;box-shadow:0 12px 50px #14354a12}
      small{letter-spacing:2px;color:#06786c;font-weight:bold}
      button{background:#076c62;color:white;border:0;padding:10px 18px;border-radius:9px;cursor:pointer}
      header{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 18px}
      iframe{display:block;border:none;width:100%;height:calc(100dvh - 48px)}
    `}</style>
  </>
}
