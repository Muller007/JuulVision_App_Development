import {LiveProjects} from "@juulvision/authentication/project-workspace";
import {signOut} from "../auth-actions";
import {createTask,updateTask,manageProject} from "./actions";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{reason?:string}>}){const {reason}=await searchParams;return <LiveProjects surface="main" signOut={signOut} createTask={createTask} updateTask={updateTask} manage={manageProject} reason={reason}/>;}
