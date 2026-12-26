import {LiveProjects} from "@juulvision/authentication/project-workspace";
import {signOut} from "../auth-actions";
export const dynamic="force-dynamic";
export default async function Page(){return <LiveProjects surface="executive" signOut={signOut}/>;}
