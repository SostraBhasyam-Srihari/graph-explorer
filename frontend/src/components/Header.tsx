interface HeaderProps {
  activeView: "applications" | "impact"
  onViewChange: (view: "applications" | "impact") => void
}

function Header({ activeView, onViewChange }: HeaderProps) {
  return (
    <header className="topbar">
      <div>
        <div className="brand">GRAPH EXPLORER</div>
        <p>Application architecture explorer</p>
      </div>

      <nav className="navigation">
        <button
          type="button"
          className={activeView === "applications" ? "nav-item active" : "nav-item"}
          onClick={() => onViewChange("applications")}
        >
          Applications
        </button>

        <button
          type="button"
          className={activeView === "impact" ? "nav-item active" : "nav-item"}
          onClick={() => onViewChange("impact")}
        >
          Impact Analysis
        </button>
      </nav>

      <div className="connection-status">
        <span className="status-dot"></span>
        Connected
      </div>
    </header>
  )
}

export default Header