import type { Application, Dependency } from "../types/application";
import type { AffectedService } from "../types/service";


const API_BASE_URL = 'http://localhost:8080/api';

export async function getApplications() : Promise<Application[]> {

    const response = await fetch(`${API_BASE_URL}/applications`);

    if(!response.ok){
        throw new Error("Failed to load application");
    }

    return response.json();

}



export async function getApplicationDependency(applicationId: string): Promise<Dependency[]>{
    const response = await fetch(
        `${API_BASE_URL}/applications/${encodeURIComponent(applicationId)}/dependencies`
    );

    if(!response.ok){
        throw new Error("Failed to load application dependencies");
    }

    return response.json();
}

export async function getAffectedServices(serviceId: string): Promise<AffectedService[]>
{
    const response = await fetch(`${API_BASE_URL}/services/${encodeURIComponent(serviceId)}/affected`)

    if(!response.ok){
        throw new Error("Failed to load affected service");
    }

    return response.json();


}