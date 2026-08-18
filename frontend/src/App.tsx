import { useState } from 'react'
import './App.css'
import ApplicationSelector from './components/ApplicationSelector'
import DependencyView from './components/DependencyView'
import Header from './components/Header'
import type { Dependency } from './types/application'
import ImpactAnalysisView from './components/ImpactAnalysisView'

function App() {

    const [activeView, setActiveView] =
    useState<"applications" | "impact">("applications")

  const [dependencies, setDependencies] = useState<Dependency[]>([])
const [selectedApplicationName, setSelectedApplicationName] = useState("")
  
  

  return (
    <div className="app">
        <Header
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <main className="main-content">

           {activeView === "applications" && (
          <>
            <ApplicationSelector
              onDependenciesLoaded={setDependencies}
              onApplicationNameSelected={setSelectedApplicationName}
            
            />

            <DependencyView
               applicationName={selectedApplicationName}
              dependencies={dependencies}
            />
          </>
        )}
      

            {activeView === "impact" && (
          <ImpactAnalysisView />
        )}
      </main>
    </div>
  )
}

export default App