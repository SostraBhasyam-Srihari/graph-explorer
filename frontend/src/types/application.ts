export interface Application {
  id: string
  name: string
  criticality: string
  environment: string
}

export interface Dependency {
  application: string
  service: string
  dependency: string
}