import { useState } from "react"
import { getAffectedServices } from "../services/app"
import type { AffectedService } from "../types/service"

function ImpactAnalysisView() {
  const services = [
    { id: "SVC-PAYMENT", name: "Payment Service" },
    { id: "SVC-AUTH", name: "Authentication Service" },
    { id: "SVC-CUSTOMER", name: "Customer Service" },
    { id: "SVC-ORDER", name: "Order Service" },
    { id: "SVC-GATEWAY", name: "API Gateway" },
  ]

  const [selectedService, setSelectedService] = useState("")
  const [affectedServices, setAffectedServices] = useState<AffectedService[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const selectedServiceName =
    services.find((service) => service.id === selectedService)?.name ?? ""

  const handleAnalyze = async () => {
    if (!selectedService) return

    try {
      setLoading(true)
      setError("")
      setAffectedServices([])

      const data = await getAffectedServices(selectedService)

      setAffectedServices(data)
    } catch (err) {
      console.error(err)
      setError("Unable to load impact information.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="impact-view">
      <div className="section-heading">
        <div>
          <p className="section-label">SERVICE IMPACT</p>

          <h2>What could be affected?</h2>

          <p className="section-description">
            Choose a service to see which other services may be affected.
          </p>
        </div>
      </div>

      <select
        className="application-select"
        value={selectedService}
        onChange={(event) => {
          setSelectedService(event.target.value)
          setAffectedServices([])
          setError("")
        }}
      >
        <option value="" disabled>
          Choose a service...
        </option>

        {services.map((service) => (
          <option key={service.id} value={service.id}>
            {service.name}
          </option>
        ))}
      </select>

      <button
        className="explore-button"
        type="button"
        disabled={!selectedService || loading}
        onClick={handleAnalyze}
      >
        <span>{loading ? "Checking impact..." : "Show affected services"}</span>
        <span className="arrow">→</span>
      </button>

      {error && (
        <div className="impact-message error">
          <strong>Unable to load impact</strong>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="impact-message">
          <strong>Checking service impact...</strong>
          <p>Looking through the service connections.</p>
        </div>
      )}

      {!loading && !error && affectedServices.length > 0 && (
        <div className="impact-result">
          <div className="result-heading">
            <div>
              <p className="section-label">POTENTIAL IMPACT</p>

              <h3>
                {affectedServices.length}{" "}
                {affectedServices.length === 1
                  ? "service could be affected"
                  : "services could be affected"}
              </h3>
            </div>
          </div>

          <div className="impact-source">
            <span className="impact-label">SELECTED SERVICE</span>
            <strong>{selectedServiceName}</strong>
          </div>

          <div className="impact-arrow">↓</div>

          <div className="affected-list">
            {affectedServices.map((item) => (
              <div
                className="affected-item"
                key={`${item.service}-${item.affectedService}`}
              >
                <span className="impact-label">COULD BE AFFECTED</span>
                <strong>{item.affectedService}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && selectedService && affectedServices.length === 0 && (
        <div className="impact-message">
          <strong>No affected services found</strong>
          <p>
            There are no recorded downstream services for this service.
          </p>
        </div>
      )}
    </section>
  )
}

export default ImpactAnalysisView