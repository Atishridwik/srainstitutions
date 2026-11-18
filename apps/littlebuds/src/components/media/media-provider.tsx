"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
type Variant={url?:string;position:{x:number;y:number}};
type Media={id:string;alt:string;desktop?:Variant;mobile?:Variant};
const Context=createContext<{images:Record<string,Media>}>({images:{}});
export function MediaProvider({children}:{children:ReactNode}){const[images,setImages]=useState<Record<string,Media>>({});useEffect(()=>{const controller=new AbortController();fetch("/api/content",{signal:controller.signal}).then(r=>r.ok?r.json():null).then(data=>{if(data?.media)setImages(Object.fromEntries(data.media.map((item:Media)=>[item.id,item])))}).catch(()=>{});return()=>controller.abort()},[]);return <Context value={{images}}>{children}</Context>}
export const useMedia=()=>useContext(Context);
export const useVariantUrl=(variant?:Variant)=>variant?.url;
