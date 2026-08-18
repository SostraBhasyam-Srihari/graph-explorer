import { useEffect, useState } from 'react'
import {getApplicationDependency, getApplications} from '../services/app'
import type {  Application, Dependency} from "../types/application"

interface ApplicationSelectorProps {
onDependenciesLoaded: (dependencies: Dependency[]) => void
  onApplicationNameSelected: (applicationName: string) => void
}

function ApplicationSelector({
  onDependenciesLoaded,
  onApplicationNameSelected
}: ApplicationSelectorProps) {

  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApplication, setSelectedApplication] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadApplications() {
      try {
        setLoading(true)
        setError('')

        const data = await getApplications()
  
        
        setApplications(data)
      } catch (err) {
        console.error(err)
        setError('Unable to load applications.')
      } finally {
        setLoading(false)
      }
    }

    loadApplications()
  }, [])


const handleSelectedApplication = async () => {
  try {
    const data = await getApplicationDependency(selectedApplication)
    onDependenciesLoaded(data)
      const application = applications.find(
                (application)=>application.id ==selectedApplication)

             
              if(application){
                onApplicationNameSelected(application.name)
              }
  } catch (err) {
    console.error(err)
  }
}



  return (
    <section className="explorer-card">
      <div className="section-heading">
        <div>
          <p className="section-label">APPLICATION</p>
          <h2>Select an application</h2>
        </div>
      </div>

      {loading && <p>Loading applications...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <select
            className="application-select"
            value={selectedApplication}
            onChange={(event) =>{
              const selectedId = event.target.value
              setSelectedApplication(selectedId);
            
            }}
          >
            <option value="" disabled>
              Choose an application...
            </option>

            {applications.map((application) => (
              <option
                key={application.id}
                value={application.id}
              >
                {application.name}
              </option>
            ))}
          </select>

          <button
            className="explore-button"
            type="button"
            disabled={!selectedApplication}
            onClick={handleSelectedApplication}
          >
            <span>Explore dependencies</span>
            <span className="arrow">→</span>
          </button>
        </>
      )}
    </section>
  )
}

export default ApplicationSelector