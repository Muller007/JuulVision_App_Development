"use server";
import {createLiveTask,updateLiveTask} from "@juulvision/authentication/project-workspace";
export async function createTask(form:FormData){await createLiveTask(form);}
export async function updateTask(form:FormData){await updateLiveTask(form);}
