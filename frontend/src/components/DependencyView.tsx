import type { Dependency } from "../types/application"

interface DependencyViewProps {
  dependencies: Dependency[],
  applicationName: string
}

function DependencyView({ applicationName,dependencies  }: DependencyViewProps) {
  if (dependencies.length === 0) {
    return (
      <section className="empty-state">
        <div className="empty-icon">◎</div>

        <h2>Your dependency map will appear here</h2>

        <p>
          Select an application above to discover how its
          services depend on one another.
        </p>
      </section>
    )
  }

  return (
    <section className="dependency-view">

        <div className="section-heading">
    <div>
      <p className="section-label">APPLICATION SERVICES</p>

      <h2>{applicationName}</h2>

      <p className="section-description">
        These services are used by this application.
      </p>
    </div>

    <div className="dependency-count">
      <strong>{dependencies.length}</strong>
      <span >
        {dependencies.length === 1
          ? "connection"
          : "connections"}
      </span>
    </div>
  </div>


      <div className="dependency-list">
        {dependencies.map((item, index) => (
          <div className="dependency-row" key={index}>
            <div className="dependency-node">
              <span className="node-label">SERVICE</span>
              <strong>{item.service}</strong>
            </div>

            <div className="dependency-arrow">→</div>

            <div className="dependency-node">
              <span className="node-label">DEPENDS ON</span>
              <strong>{item.dependency}</strong>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default DependencyView