import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectContext } from '../../contexts/ProjectContext';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import WorkflowManager from '../api-designer/components/WorkflowManager';

const WorkflowsPage = () => {
  const navigate = useNavigate();
  const { 
    projects,
    currentProject, 
    setCurrentProject,
    getProjectWorkflows,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow
  } = useProjectContext();
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showWorkflowManager, setShowWorkflowManager] = useState(false);
  const [filterActive, setFilterActive] = useState('all'); // 'all', 'active', 'inactive'
  const [viewMode, setViewMode] = useState('projects'); // 'projects' or 'workflows'

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setCurrentProject(project);
    setViewMode('workflows');
  };

  const handleBackToProjects = () => {
    setViewMode('projects');
    setSelectedProject(null);
  };

  const handleWorkflowClick = (project, workflow) => {
    setCurrentProject(project);
    // Navigate to API designer with main workflow
    navigate(`/api-designer/${project.id}/${workflow.id}`);
  };

  const handleCreateWorkflow = (project) => {
    setCurrentProject(project);
    setSelectedProject(project);
    setShowWorkflowManager(true);
  };

  const handleToggleMainWorkflow = (project) => {
    const workflows = getProjectWorkflowsList(project);
    const mainWorkflow = workflows.find(w => w.name === 'Main Workflow');
    if (mainWorkflow) {
      setCurrentProject(project);
      updateWorkflow(mainWorkflow.id, { ...mainWorkflow, active: !mainWorkflow.active });
    }
  };

  const getProjectWorkflowsList = (project) => {
    const tempCurrent = currentProject;
    setCurrentProject(project);
    const workflows = getProjectWorkflows();
    setCurrentProject(tempCurrent);
    return workflows || [];
  };

  const filteredProjects = projects.filter(project => 
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="flex-1 flex pt-16 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Content Area */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-60'} overflow-hidden`}>
          
          {/* Page Header */}
          <div className="bg-surface border-b border-border px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                {viewMode === 'workflows' && (
                  <button
                    onClick={handleBackToProjects}
                    className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Icon name="ArrowLeft" size={18} />
                    <span className="text-sm font-medium">Back to Projects</span>
                  </button>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-foreground">
                    {viewMode === 'projects' ? 'All Projects' : `${selectedProject?.name} - Workflows`}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    {viewMode === 'projects' 
                      ? 'Select a project to view and manage its workflows'
                      : `Manage workflows for ${selectedProject?.name}`
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/dashboard')}
                >
                  <Icon name="LayoutDashboard" size={16} className="mr-2" />
                  Dashboard
                </Button>
                {viewMode === 'workflows' && selectedProject && (
                  <Button
                    size="sm"
                    onClick={() => handleCreateWorkflow(selectedProject)}
                  >
                    <Icon name="Plus" size={16} className="mr-2" />
                    New Workflow
                  </Button>
                )}
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center space-x-4">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Search projects and workflows..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon="Search"
                />
              </div>
              
              <div className="flex items-center space-x-2 border border-border rounded-lg p-1">
                <button
                  onClick={() => setFilterActive('all')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    filterActive === 'all' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterActive('active')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    filterActive === 'active' 
                      ? 'bg-success text-white' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setFilterActive('inactive')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    filterActive === 'inactive' 
                      ? 'bg-muted text-foreground' 
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Inactive
                </button>
              </div>
            </div>
          </div>

          {/* Projects and Workflows Grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {viewMode === 'projects' ? (
              /* Projects View - Show as Folders */
              <div>
                {filteredProjects.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Icon name="FolderOpen" size={64} className="text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold text-foreground mb-2">No Projects Found</h3>
                    <p className="text-muted-foreground mb-6">
                      {searchQuery ? 'Try adjusting your search query' : 'Create your first project to get started'}
                    </p>
                    <Button onClick={() => navigate('/dashboard')}>
                      <Icon name="Plus" size={16} className="mr-2" />
                      Go to Dashboard
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProjects.map(project => {
                      const workflows = getProjectWorkflowsList(project);
                      const mainWorkflow = workflows.find(w => w.name === 'Main Workflow');
                      
                      return (
                        <div
                          key={project.id}
                          onClick={() => handleProjectClick(project)}
                          className="group relative bg-surface border-2 border-border rounded-xl p-6 hover:border-primary hover:shadow-lg transition-all cursor-pointer"
                        >
                          {/* Project Folder Icon */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                              <Icon name="FolderOpen" size={32} className="text-primary" />
                            </div>
                            {mainWorkflow?.active && (
                              <span className="px-2 py-1 bg-success/20 text-success text-xs rounded-full font-medium">
                                Active
                              </span>
                            )}
                          </div>

                          {/* Project Info */}
                          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                            {project.name}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                            {project.description}
                          </p>

                          {/* Stats */}
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <Icon name="Workflow" size={14} />
                              <span>{workflows.length} workflows</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Icon name="Tag" size={14} />
                              <span className="capitalize">{project.type}</span>
                            </div>
                          </div>

                          {/* Hover Arrow */}
                          <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Icon name="ArrowRight" size={20} className="text-primary" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* Workflows View - Show workflows for selected project */
              selectedProject && (() => {
                const workflows = getProjectWorkflowsList(selectedProject);
                const mainWorkflow = workflows.find(w => w.name === 'Main Workflow');
                const subWorkflows = workflows.filter(w => w.name !== 'Main Workflow');

                return (
                  <div className="space-y-6">
                    {/* Main Workflow Container */}
                    <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-2 border-primary/30 rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                            <Icon name="GitBranch" size={32} className="text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-xl font-bold text-foreground">Main Workflow</h3>
                              <span className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full font-bold uppercase tracking-wide">
                                Master
                              </span>
                              {mainWorkflow?.active && (
                                <span className="px-2 py-1 bg-success/20 text-success text-xs rounded-full font-medium">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Main orchestration workflow • Contains {mainWorkflow?.nodes?.length || 0} nodes • Click to edit and design API flow
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          {/* Activation Toggle - Only for Main Workflow */}
                          <div className="text-right">
                            <div className="text-xs text-muted-foreground mb-2">Main Workflow Status</div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleMainWorkflow(selectedProject);
                              }}
                              className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 shadow-lg ${
                                mainWorkflow?.active ? 'bg-success' : 'bg-muted'
                              }`}
                              title={mainWorkflow?.active ? 'Deactivate Main Workflow' : 'Activate Main Workflow'}
                            >
                              <span
                                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform ${
                                  mainWorkflow?.active ? 'translate-x-9' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>

                          <div className="h-12 w-px bg-border"></div>

                          {/* Open Main Workflow Button */}
                          <Button
                            onClick={() => mainWorkflow && handleWorkflowClick(selectedProject, mainWorkflow)}
                            disabled={!mainWorkflow}
                          >
                            <Icon name="ExternalLink" size={16} className="mr-2" />
                            Open Designer
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center space-x-2 text-xs text-muted-foreground bg-white/50 dark:bg-black/20 px-3 py-2 rounded-lg">
                        <Icon name="Info" size={14} />
                        <span>The Main Workflow is the master orchestrator. Import sub-workflows below as references to build complex API architectures.</span>
                      </div>
                    </div>

                    {/* Sub-Workflows - For Reference Only */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">Sub-Workflows</h3>
                          <p className="text-sm text-muted-foreground">Import these workflows into Main Workflow as references</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCreateWorkflow(selectedProject)}
                        >
                          <Icon name="Plus" size={14} className="mr-2" />
                          New Sub-Workflow
                        </Button>
                      </div>

                      {subWorkflows.length === 0 ? (
                        <div className="text-center py-12 bg-muted/30 rounded-lg">
                          <Icon name="Workflow" size={48} className="mx-auto mb-3 text-muted-foreground opacity-50" />
                          <p className="text-muted-foreground mb-4">
                            No sub-workflows yet. Create modular workflows to import into your main workflow.
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCreateWorkflow(selectedProject)}
                          >
                            <Icon name="Plus" size={14} className="mr-2" />
                            Create Sub-Workflow
                          </Button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {subWorkflows.map(workflow => (
                            <div
                              key={workflow.id}
                              onClick={() => handleWorkflowClick(selectedProject, workflow)}
                              className="group bg-surface border border-border rounded-lg p-4 hover:border-primary hover:shadow-md transition-all cursor-pointer"
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                  <Icon name="Workflow" size={24} className="text-muted-foreground group-hover:text-primary" />
                                </div>
                                <span className="px-2 py-0.5 bg-accent/20 text-accent text-xs rounded font-medium">
                                  Reference
                                </span>
                              </div>

                              <h4 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                                {workflow.name}
                              </h4>
                              
                              <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-3">
                                <span className="flex items-center">
                                  <Icon name="Box" size={12} className="mr-1" />
                                  {workflow.nodes?.length || 0} nodes
                                </span>
                              </div>

                              <div className="text-xs text-muted-foreground">
                                Updated {new Date(workflow.updatedAt).toLocaleDateString()}
                              </div>

                              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Icon name="ArrowRight" size={16} className="text-primary" />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </div>

      {/* Workflow Manager Modal */}
      {showWorkflowManager && selectedProject && (
        <WorkflowManager
          workflows={getProjectWorkflowsList(selectedProject)}
          currentWorkflow={null}
          onSelectWorkflow={(workflow) => {
            handleWorkflowClick(selectedProject, workflow);
            setShowWorkflowManager(false);
          }}
          onCreateWorkflow={(name) => {
            createWorkflow(name);
            setShowWorkflowManager(false);
          }}
          onUpdateWorkflow={updateWorkflow}
          onDeleteWorkflow={deleteWorkflow}
          onClose={() => setShowWorkflowManager(false)}
        />
      )}
    </div>
  );
};

export default WorkflowsPage;
