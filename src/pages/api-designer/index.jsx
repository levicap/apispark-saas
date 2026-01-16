import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProjectContext } from '../../contexts/ProjectContext';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import ComponentLibrary from './components/ComponentLibrary';
import WorkflowCanvas from './components/WorkflowCanvas';
import InspectorPanel from './components/InspectorPanel';
import ProjectManager from './components/ProjectManager';
import WorkflowManager from './components/WorkflowManager';
import CodeEditor from './components/CodeEditor';
import DatabaseSchemaImport from './components/DatabaseSchemaImport';
import CodeGenerator from './components/CodeGenerator';
import ApiKeyGenerator from './components/ApiKeyGenerator';
import ApiDocumentationGenerator from './components/ApiDocumentationGenerator';
import TeamManagement from './components/TeamManagement';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';

const APIDesigner = () => {
  const navigate = useNavigate();
  const { projectId, workflowId } = useParams();
  const { 
    projects,
    currentProject, 
    setCurrentProject,
    getCurrentProjectNodes, 
    updateProjectNodes,
    getCurrentProjectSchema,
    getProjectWorkflows,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    updateWorkflowNodes,
    getWorkflowById
  } = useProjectContext();
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [componentLibraryCollapsed, setComponentLibraryCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [workflowNodes, setWorkflowNodes] = useState([]);
  const [currentWorkflow, setCurrentWorkflow] = useState(null);
  const [workflows, setWorkflows] = useState([]);
  const [showGrid, setShowGrid] = useState(true);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [saveStatus, setSaveStatus] = useState('saved');
  
  // Modal states
  const [showProjectManager, setShowProjectManager] = useState(false);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [showDatabaseImport, setShowDatabaseImport] = useState(false);
  const [showCodeGenerator, setShowCodeGenerator] = useState(false);
  const [showApiKeyGenerator, setShowApiKeyGenerator] = useState(false);
  const [showApiDocsGenerator, setShowApiDocsGenerator] = useState(false);
  const [showTeamManagement, setShowTeamManagement] = useState(false);
  const [showWorkflowSettings, setShowWorkflowSettings] = useState(false);
  const [editingWorkflowName, setEditingWorkflowName] = useState('');

  // Load project and workflow from URL params
  useEffect(() => {
    if (projectId && workflowId) {
      // Find and set the project
      const project = projects.find(p => p.id === projectId);
      if (project) {
        setCurrentProject(project);
      } else {
        // Project not found, redirect to workflows
        navigate('/workflows');
      }
    } else {
      // No params, redirect to workflows
      navigate('/workflows');
    }
  }, [projectId, workflowId, projects, setCurrentProject, navigate]);

  // Refresh currentProject when projects array changes (after updates)
  useEffect(() => {
    if (currentProject && projectId) {
      const updatedProject = projects.find(p => p.id === projectId);
      if (updatedProject && JSON.stringify(updatedProject) !== JSON.stringify(currentProject)) {
        setCurrentProject(updatedProject);
      }
    }
  }, [projects, projectId, currentProject, setCurrentProject]);

  // Load workflows and set current workflow when project changes
  useEffect(() => {
    if (currentProject && workflowId) {
      const projectWorkflows = getProjectWorkflows();
      setWorkflows(projectWorkflows || []);
      
      // Set the workflow from URL
      const workflow = projectWorkflows?.find(w => w.id === workflowId);
      if (workflow) {
        setCurrentWorkflow(workflow);
      } else {
        // Workflow not found, redirect to workflows
        navigate('/workflows');
      }
      
      setSelectedNode(null);
      setHistory([]);
      setHistoryIndex(-1);
      setSaveStatus('saved');
    }
  }, [currentProject, workflowId, getProjectWorkflows, navigate]);
  
  // Load workflow nodes when current workflow changes
  useEffect(() => {
    if (currentWorkflow) {
      setWorkflowNodes(currentWorkflow.nodes || []);
      setSelectedNode(null);
    } else {
      setWorkflowNodes([]);
    }
  }, [currentWorkflow]);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (saveStatus === 'unsaved' && currentProject) {
        handleSave();
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [saveStatus, currentProject]);

  const handleSave = useCallback(() => {
    if (!currentProject || !currentWorkflow) return;
    
    setSaveStatus('saving');
    updateWorkflowNodes(currentWorkflow.id, workflowNodes);
    
    // Simulate save operation
    setTimeout(() => {
      setSaveStatus('saved');
    }, 1000);
  }, [currentProject, currentWorkflow, workflowNodes, updateWorkflowNodes]);

  const handleNodeSelect = useCallback((node) => {
    setSelectedNode(node);
  }, []);

  const handleNodeAdd = useCallback((node) => {
    const newNode = {
      ...node,
      id: node?.id || `node-${Date.now()}`,
      position: node?.position || { x: 200, y: 200 },
      data: node?.data || {} // Ensure data object exists
    };
    
    setWorkflowNodes(prev => [...prev, newNode]);
    setSaveStatus('unsaved');
    
    // Add to history
    setHistory(prev => [...prev?.slice(0, historyIndex + 1), { type: 'add-node', node: newNode }]);
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const handleNodeUpdate = useCallback((updatedNode) => {
    setWorkflowNodes(prev => prev?.map(node => 
      node?.id === updatedNode?.id ? updatedNode : node
    ));
    setSelectedNode(updatedNode); // Update selected node to reflect changes
    setSaveStatus('unsaved');
  }, []);

  const handleNodeMove = useCallback((nodeId, newPosition) => {
    setWorkflowNodes(prev => prev?.map(node => 
      node?.id === nodeId ? { ...node, position: newPosition } : node
    ));
    setSaveStatus('unsaved');
  }, []);

  const handleNodeDelete = useCallback((nodeId) => {
    setWorkflowNodes(prev => prev?.filter(node => node?.id !== nodeId));
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
    setSaveStatus('unsaved');
  }, [selectedNode]);

  const handleUndo = useCallback(() => {
    if (historyIndex >= 0) {
      const action = history?.[historyIndex];
      if (action?.type === 'add-node') {
        setWorkflowNodes(prev => prev?.filter(n => n?.id !== action?.node?.id));
      }
      setHistoryIndex(prev => prev - 1);
      setSaveStatus('unsaved');
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history?.length - 1) {
      const action = history?.[historyIndex + 1];
      if (action?.type === 'add-node') {
        setWorkflowNodes(prev => [...prev, action?.node]);
      }
      setHistoryIndex(prev => prev + 1);
      setSaveStatus('unsaved');
    }
  }, [history, historyIndex]);

  const handleAlignNodes = useCallback(() => {
    // Simple grid alignment
    setWorkflowNodes(prev => prev?.map((node, index) => ({
      ...node,
      position: {
        x: 100 + (index % 4) * 350,
        y: 100 + Math.floor(index / 4) * 250
      }
    })));
    setSaveStatus('unsaved');
  }, []);

  const handleImportDatabaseSchema = (schemas) => {
    // Generate nodes from imported database schemas
    const newNodes = [];
    let xOffset = 100;
    let yOffset = 100;

    schemas.forEach((schema, index) => {
      // Create database table node
      newNodes.push({
        id: `table_${schema.name}_${Date.now()}`,
        type: 'table',
        name: `${schema.name} Table`,
        color: 'bg-gray-600',
        icon: 'Table',
        position: { x: xOffset + (index * 300), y: yOffset },
        data: {
          method: 'TABLE',
          endpoint: schema.name,
          description: `Database table: ${schema.name}`,
          parameters: [],
          responses: {},
          databaseType: 'table',
          schema: schema
        },
        connections: []
      });

      // Create GET endpoint for the table
      newNodes.push({
        id: `get_${schema.name}_${Date.now()}`,
        type: 'get',
        name: `GET ${schema.name}`,
        color: 'bg-green-500',
        icon: 'Download',
        position: { x: xOffset + (index * 300), y: yOffset + 150 },
        data: {
          method: 'GET',
          endpoint: `/api/${schema.name}`,
          description: `Retrieve all ${schema.name}`,
          parameters: [
            { name: 'page', type: 'number', required: false },
            { name: 'limit', type: 'number', required: false }
          ],
          responses: {
            200: { description: 'Success', schema: `${schema.name}[]` },
            400: { description: 'Bad Request' }
          }
        },
        connections: [
          { targetId: `table_${schema.name}_${Date.now()}`, type: 'default' }
        ]
      });

      // Create POST endpoint for the table
      newNodes.push({
        id: `post_${schema.name}_${Date.now()}`,
        type: 'post',
        name: `POST ${schema.name}`,
        color: 'bg-blue-500',
        icon: 'Plus',
        position: { x: xOffset + (index * 300), y: yOffset + 300 },
        data: {
          method: 'POST',
          endpoint: `/api/${schema.name}`,
          description: `Create new ${schema.name}`,
          parameters: schema.columns
            .filter(col => !col.name.includes('id') && !col.name.includes('created_at') && !col.name.includes('updated_at'))
            .map(col => ({
              name: col.name,
              type: col.type.includes('VARCHAR') ? 'string' : 
                    col.type.includes('INT') ? 'number' : 
                    col.type.includes('DECIMAL') ? 'number' : 'string',
              required: !col.nullable
            })),
          responses: {
            201: { description: 'Created', schema: schema.name },
            400: { description: 'Bad Request' }
          }
        },
        connections: [
          { targetId: `table_${schema.name}_${Date.now()}`, type: 'default' }
        ]
      });
    });

    // Add new nodes to existing workflow
    const updatedNodes = [...workflowNodes, ...newNodes];
    setWorkflowNodes(updatedNodes);

    // Auto-save to current project
    if (currentProject) {
      updateProjectNodes(currentProject?.id, updatedNodes);
    }
  };

  const handleImportSchemaEntities = () => {
    const projectSchema = getCurrentProjectSchema();
    const entities = projectSchema?.entities || [];
    
    if (entities.length === 0) {
      alert('No entities found in schema canvas. Please create entities first.');
      return;
    }

    // Generate nodes from schema entities
    const newNodes = [];
    let xOffset = 100;
    let yOffset = 100;

    entities.forEach((entity, index) => {
      // Create entity node
      newNodes.push({
        id: `entity_${entity.name}_${Date.now()}`,
        type: 'entity',
        name: `${entity.name} Entity`,
        color: 'bg-purple-600',
        icon: 'Database',
        position: { x: xOffset + (index * 300), y: yOffset },
        data: {
          method: 'ENTITY',
          endpoint: entity.name,
          description: `Entity: ${entity.name}`,
          parameters: [],
          responses: {},
          entityType: 'entity',
          entity: entity
        },
        connections: []
      });

      // Create GET endpoint for the entity
      newNodes.push({
        id: `get_entity_${entity.name}_${Date.now()}`,
        type: 'get',
        name: `GET ${entity.name}`,
        color: 'bg-green-500',
        icon: 'Download',
        position: { x: xOffset + (index * 300), y: yOffset + 150 },
        data: {
          method: 'GET',
          endpoint: `/api/${entity.name}`,
          description: `Retrieve all ${entity.name}`,
          parameters: [
            { name: 'page', type: 'number', required: false },
            { name: 'limit', type: 'number', required: false }
          ],
          responses: {
            200: { description: 'Success', schema: `${entity.name}[]` },
            400: { description: 'Bad Request' }
          }
        },
        connections: [
          { targetId: `entity_${entity.name}_${Date.now()}`, type: 'default' }
        ]
      });

      // Create POST endpoint for the entity
      newNodes.push({
        id: `post_entity_${entity.name}_${Date.now()}`,
        type: 'post',
        name: `POST ${entity.name}`,
        color: 'bg-blue-500',
        icon: 'Plus',
        position: { x: xOffset + (index * 300), y: yOffset + 300 },
        data: {
          method: 'POST',
          endpoint: `/api/${entity.name}`,
          description: `Create new ${entity.name}`,
          parameters: entity.fields
            ?.filter(field => !field.name.includes('id') && !field.primaryKey)
            ?.map(field => ({
              name: field.name,
              type: field.type === 'bigint' ? 'number' : 
                    field.type === 'varchar' ? 'string' : 
                    field.type === 'text' ? 'string' : 
                    field.type === 'timestamp' ? 'string' : 'string',
              required: !field.nullable
            })) || [],
          responses: {
            201: { description: 'Created', schema: entity.name },
            400: { description: 'Bad Request' }
          }
        },
        connections: [
          { targetId: `entity_${entity.name}_${Date.now()}`, type: 'default' }
        ]
      });
    });

    // Add new nodes to existing workflow
    const updatedNodes = [...workflowNodes, ...newNodes];
    setWorkflowNodes(updatedNodes);
    
    // Auto-save to current project
    if (currentProject) {
      updateProjectNodes(currentProject?.id, updatedNodes);
    }
  };

  const handleGenerateCode = () => {
    setShowCodeGenerator(true);
  };

  // Workflow Management Handlers
  const handleSelectWorkflow = (workflow) => {
    setCurrentWorkflow(workflow);
    setShowWorkflowManager(false);
  };

  const handleCreateWorkflow = (workflowName) => {
    const newWorkflow = createWorkflow(workflowName);
    const updatedWorkflows = getProjectWorkflows();
    setWorkflows(updatedWorkflows);
    setCurrentWorkflow(newWorkflow);
  };

  const handleUpdateWorkflow = (workflowId, updates) => {
    updateWorkflow(workflowId, updates);
    
    // Get fresh project data after update
    setTimeout(() => {
      const updatedProject = projects.find(p => p.id === projectId);
      if (updatedProject) {
        setCurrentProject(updatedProject);
        const updatedWorkflows = updatedProject.workflows || [];
        setWorkflows(updatedWorkflows);
        
        // Update current workflow if it's the one being updated
        if (currentWorkflow?.id === workflowId) {
          const updatedWorkflow = updatedWorkflows.find(w => w.id === workflowId);
          if (updatedWorkflow) {
            setCurrentWorkflow(updatedWorkflow);
          }
        }
      }
    }, 0);
  };

  const handleDeleteWorkflow = (workflowId) => {
    deleteWorkflow(workflowId);
    
    // If deleted workflow was current, redirect to workflows page
    if (currentWorkflow?.id === workflowId) {
      navigate('/workflows');
    } else {
      // Refresh workflows list
      setTimeout(() => {
        const updatedProject = projects.find(p => p.id === projectId);
        if (updatedProject) {
          setCurrentProject(updatedProject);
          setWorkflows(updatedProject.workflows || []);
        }
      }, 0);
    }
  };

  const handleRenameWorkflow = () => {
    if (editingWorkflowName.trim() && currentWorkflow) {
      handleUpdateWorkflow(currentWorkflow.id, { name: editingWorkflowName.trim() });
      setShowWorkflowSettings(false);
      setEditingWorkflowName('');
    }
  };

  const handleDeleteCurrentWorkflow = () => {
    if (currentWorkflow && confirm(`Delete workflow "${currentWorkflow.name}"?`)) {
      handleDeleteWorkflow(currentWorkflow.id);
    }
  };

  const handleToggleWorkflowActive = () => {
    if (currentWorkflow) {
      handleUpdateWorkflow(currentWorkflow.id, { active: !currentWorkflow.active });
    }
  };

  const getSaveStatusIcon = () => {
    switch (saveStatus) {
      case 'saving': return 'Loader2';
      case 'saved': return 'Check';
      case 'unsaved': return 'AlertCircle';
      default: return 'Save';
    }
  };

  const getSaveStatusText = () => {
    switch (saveStatus) {
      case 'saving': return 'Saving...';
      case 'saved': return 'All changes saved';
      case 'unsaved': return 'Unsaved changes';
      default: return 'Save';
    }
  };

  if (!currentProject) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Icon name="Code" size={64} className="mx-auto mb-4 text-text-secondary opacity-50" />
          <h2 className="text-xl font-semibold text-text-primary mb-2">No Project Selected</h2>
          <p className="text-text-secondary">Please select a project from the header to start designing your API.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="flex-1 flex pt-16">
        {/* Main Sidebar */}
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Content Area */}
        <div className={`flex-1 flex transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-60'}`}>
          
          {/* Component Library */}
          <div className={`transition-all duration-300 ${componentLibraryCollapsed ? 'w-16' : 'w-64'}`}>
            <ComponentLibrary 
              onNodeAdd={handleNodeAdd} 
              isCollapsed={componentLibraryCollapsed}
              onToggleCollapse={() => setComponentLibraryCollapsed(!componentLibraryCollapsed)}
            />
          </div>

          {/* Canvas Area - Now full width with floating inspector */}
          <div className="flex-1 flex flex-col relative">
            
            {/* Project Header */}
            <div className="bg-surface border-b border-border px-6 py-4">
              <div className="flex items-center justify-between">
                {/* Left section - Project info */}
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigate('/workflows')}
                    className="flex items-center space-x-2 px-3 py-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors group"
                    title="Back to Workflows"
                  >
                    <Icon name="ArrowLeft" size={18} />
                    <span className="text-sm font-medium">All Workflows</span>
                  </button>
                  
                  <div className="h-8 w-px bg-border"></div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon name="FolderOpen" size={20} className="text-primary" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold text-foreground leading-none">{currentProject?.name}</h1>
                      <div className="flex items-center space-x-2 mt-1">
                        <Icon name="Workflow" size={12} className="text-muted-foreground" />
                        <span className="text-xs text-muted-foreground font-medium">{currentWorkflow?.name || 'No Workflow'}</span>
                        {currentWorkflow?.active && (
                          <span className="px-1.5 py-0.5 bg-success/20 text-success text-xs rounded font-medium">
                            Active
                          </span>
                        )}
                        <button
                          onClick={() => {
                            setEditingWorkflowName(currentWorkflow?.name || '');
                            setShowWorkflowSettings(true);
                          }}
                          className="p-1 text-muted-foreground hover:text-primary hover:bg-muted rounded transition-colors"
                          title="Workflow Settings"
                        >
                          <Icon name="Settings" size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="h-10 w-px bg-border"></div>
                  
                  {/* Schema Selector */}
                  <div className="flex items-center space-x-2">
                    <Icon name="Database" size={16} className="text-muted-foreground" />
                    <select
                      className="px-3 py-1.5 bg-muted border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted/80 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                      defaultValue="default"
                      title="Select Schema"
                    >
                      <option value="default">Default Schema</option>
                      <option value="users">Users Schema</option>
                      <option value="products">Products Schema</option>
                      <option value="orders">Orders Schema</option>
                      <option value="create">+ Create New Schema</option>
                    </select>
                  </div>
                </div>

                {/* Right section - Actions and info */}
                <div className="flex items-center space-x-3">
                  {/* Workflow stats */}
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
                    <div className="flex items-center space-x-1.5">
                      <Icon name="Box" size={12} />
                      <span>{workflowNodes?.length} nodes</span>
                    </div>
                    <div className="h-3 w-px bg-border"></div>
                    <div className="flex items-center space-x-1.5">
                      <Icon name="Tag" size={12} />
                      <span className="capitalize">{currentProject?.type || 'REST'}</span>
                    </div>
                    <div className="h-3 w-px bg-border"></div>
                    <div className="flex items-center space-x-1.5">
                      {saveStatus === 'saved' && <Icon name="Check" size={12} className="text-success" />}
                      {saveStatus === 'saving' && <Icon name="Loader2" size={12} className="animate-spin text-warning" />}
                      {saveStatus === 'unsaved' && <Icon name="AlertCircle" size={12} className="text-warning" />}
                      <span className={
                        saveStatus === 'saved' ? 'text-success' :
                        saveStatus === 'saving' ? 'text-warning' : 'text-warning'
                      }>
                        {getSaveStatusText()}
                      </span>
                    </div>
                  </div>

                  <div className="h-8 w-px bg-border"></div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDatabaseImport(true)}
                      className="h-9"
                    >
                      <Icon name="Database" size={14} className="mr-2" />
                      Import DB
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleImportSchemaEntities}
                      className="h-9"
                    >
                      <Icon name="Table" size={14} className="mr-2" />
                      Schema
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiKeyGenerator(true)}
                      className="h-9"
                    >
                      <Icon name="Key" size={14} className="mr-2" />
                      Keys
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowApiDocsGenerator(true)}
                      className="h-9"
                    >
                      <Icon name="FileText" size={14} className="mr-2" />
                      Docs
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowTeamManagement(true)}
                      className="h-9"
                    >
                      <Icon name="Users" size={14} className="mr-2" />
                      Team
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleGenerateCode}
                      className="h-9"
                    >
                      <Icon name="Code" size={14} className="mr-2" />
                      Generate
                    </Button>
                  </div>

                  <div className="h-8 w-px bg-border"></div>

                  {/* Panel Toggles */}
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setComponentLibraryCollapsed(!componentLibraryCollapsed)}
                      className={`h-9 w-9 p-0 ${componentLibraryCollapsed ? 'text-muted-foreground' : 'text-primary'}`}
                      title="Toggle Component Library"
                    >
                      <Icon name="PanelLeft" size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setInspectorCollapsed(!inspectorCollapsed)}
                      className={`h-9 w-9 p-0 ${inspectorCollapsed ? 'text-muted-foreground' : 'text-primary'}`}
                      title="Toggle Inspector Panel"
                    >
                      <Icon name="PanelRight" size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Canvas */}
            <WorkflowCanvas
              nodes={workflowNodes}
              onNodeSelect={handleNodeSelect}
              onNodesChange={setWorkflowNodes}
              selectedNode={selectedNode}
              showGrid={showGrid}
            />



            {/* Floating Quick Actions */}
            <div className="absolute bottom-6 right-6 flex flex-col space-y-2">
              <Button
                variant="default"
                size="icon"
                onClick={() => setShowDatabaseImport(true)}
                className="w-12 h-12 rounded-full shadow-lg"
                title="Import Database Schema"
              >
                <Icon name="Database" size={20} />
              </Button>
              
              <Button
                variant="default"
                size="icon"
                onClick={handleImportSchemaEntities}
                className="w-12 h-12 rounded-full shadow-lg"
                title="Import Schema Entities"
              >
                <Icon name="Table" size={20} />
              </Button>
              
              <Button
                variant="default"
                size="icon"
                onClick={handleGenerateCode}
                className="w-12 h-12 rounded-full shadow-lg"
                title="Generate Code"
              >
                <Icon name="Code" size={20} />
              </Button>
            </div>
          </div>

          {/* Inspector Panel - Floating on right side */}
          <div className={`transition-all duration-300 ${inspectorCollapsed ? 'w-0' : 'w-80'} border-l border-border bg-surface flex-shrink-0`}>
            {selectedNode && !inspectorCollapsed && (
              <InspectorPanel
                selectedNode={selectedNode}
                onNodeUpdate={handleNodeUpdate}
                onNodeDelete={handleNodeDelete}
                onClose={() => setSelectedNode(null)}
                isCollapsed={false}
              />
            )}
          </div>
          
          {/* Component Library Toggle Button (when collapsed) */}
          {componentLibraryCollapsed && (
            <div className={`fixed top-1/2 transform -translate-y-1/2 z-50 ${sidebarCollapsed ? 'left-20' : 'left-64'} transition-all duration-300`}>
              <button
                onClick={() => setComponentLibraryCollapsed(false)}
                className="w-12 h-12 bg-primary text-primary-foreground rounded-r-lg shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center"
                title="Open Component Library"
              >
                <Icon name="ChevronRight" size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ProjectManager
        isOpen={showProjectManager}
        onClose={() => setShowProjectManager(false)}
      />

      <CodeEditor
        isOpen={showCodeEditor}
        onClose={() => setShowCodeEditor(false)}
        selectedNode={selectedNode}
        workflowNodes={workflowNodes}
        currentProject={currentProject}
      />

      <DatabaseSchemaImport
        isOpen={showDatabaseImport}
        onClose={() => setShowDatabaseImport(false)}
        onImport={handleImportDatabaseSchema}
      />

      <CodeGenerator
        isOpen={showCodeGenerator}
        onClose={() => setShowCodeGenerator(false)}
        nodes={workflowNodes}
        currentProject={currentProject}
      />

      <ApiKeyGenerator
        isOpen={showApiKeyGenerator}
        onClose={() => setShowApiKeyGenerator(false)}
        currentProject={currentProject}
      />

      <ApiDocumentationGenerator
        isOpen={showApiDocsGenerator}
        onClose={() => setShowApiDocsGenerator(false)}
        nodes={workflowNodes}
        currentProject={currentProject}
      />

      <TeamManagement
        isOpen={showTeamManagement}
        onClose={() => setShowTeamManagement(false)}
        currentProject={currentProject}
      />

      {/* Workflow Settings Modal */}
      {showWorkflowSettings && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-lg shadow-xl w-full max-w-md">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-semibold text-text-primary">Workflow Settings</h2>
              <button
                onClick={() => {
                  setShowWorkflowSettings(false);
                  setEditingWorkflowName('');
                }}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                <Icon name="X" size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Workflow Name */}
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Workflow Name
                </label>
                <input
                  type="text"
                  value={editingWorkflowName}
                  onChange={(e) => setEditingWorkflowName(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter workflow name"
                />
              </div>

              {/* Active Status */}
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">
                    Active Status
                  </label>
                  <p className="text-xs text-text-secondary">
                    Active workflows can be executed
                  </p>
                </div>
                <button
                  onClick={handleToggleWorkflowActive}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    currentWorkflow?.active ? 'bg-primary' : 'bg-border'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      currentWorkflow?.active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Danger Zone */}
              <div className="pt-4 border-t border-border">
                <label className="block text-sm font-medium text-error mb-2">
                  Danger Zone
                </label>
                <button
                  onClick={handleDeleteCurrentWorkflow}
                  className="w-full px-4 py-2 bg-error/10 text-error hover:bg-error/20 rounded-lg transition-colors font-medium"
                >
                  Delete Workflow
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-border">
              <button
                onClick={() => {
                  setShowWorkflowSettings(false);
                  setEditingWorkflowName('');
                }}
                className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRenameWorkflow}
                disabled={!editingWorkflowName.trim()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Spacer */}
      <div className="h-16 md:hidden" />
    </div>
  );
};

export default APIDesigner;