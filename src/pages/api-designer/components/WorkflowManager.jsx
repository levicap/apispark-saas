import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const WorkflowManager = ({ 
  workflows = [], 
  currentWorkflow,
  onSelectWorkflow,
  onCreateWorkflow,
  onUpdateWorkflow,
  onDeleteWorkflow,
  onClose 
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');

  const handleCreate = () => {
    if (newWorkflowName.trim()) {
      onCreateWorkflow(newWorkflowName.trim());
      setNewWorkflowName('');
      setIsCreating(false);
    }
  };

  const handleToggleActive = (workflow) => {
    onUpdateWorkflow(workflow.id, { ...workflow, active: !workflow.active });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center space-x-2">
            <Icon name="Workflow" size={24} />
            <h2 className="text-xl font-semibold text-foreground">Workflows</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            <Icon name="X" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Create New Workflow */}
          {isCreating ? (
            <div className="mb-4 p-4 border border-border rounded-lg bg-muted/30">
              <h3 className="text-sm font-medium text-foreground mb-3">Create New Workflow</h3>
              <div className="flex space-x-2">
                <Input
                  value={newWorkflowName}
                  onChange={(e) => setNewWorkflowName(e.target.value)}
                  placeholder="Workflow name..."
                  onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
                  autoFocus
                />
                <Button onClick={handleCreate} disabled={!newWorkflowName.trim()}>
                  Create
                </Button>
                <Button variant="outline" onClick={() => {
                  setIsCreating(false);
                  setNewWorkflowName('');
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button 
              onClick={() => setIsCreating(true)}
              className="mb-4 w-full"
              variant="outline"
            >
              <Icon name="Plus" size={16} className="mr-2" />
              New Workflow
            </Button>
          )}

          {/* Workflows List */}
          <div className="space-y-2">
            {workflows.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Icon name="Workflow" size={48} className="mx-auto mb-2 opacity-50" />
                <p>No workflows yet. Create your first workflow to get started.</p>
              </div>
            ) : (
              workflows.map((workflow) => (
                <div
                  key={workflow.id}
                  className={`p-4 border rounded-lg transition-all cursor-pointer ${
                    currentWorkflow?.id === workflow.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border hover:border-primary/50 hover:bg-muted/30'
                  }`}
                  onClick={() => onSelectWorkflow(workflow)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <Icon 
                          name="Workflow" 
                          size={20} 
                          className={workflow.active ? 'text-success' : 'text-muted-foreground'}
                        />
                        <div>
                          <h3 className="font-medium text-foreground">{workflow.name}</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            {workflow.nodes?.length || 0} nodes • 
                            Last updated: {new Date(workflow.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Active Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActive(workflow);
                        }}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          workflow.active ? 'bg-success' : 'bg-muted'
                        }`}
                        title={workflow.active ? 'Active' : 'Inactive'}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            workflow.active ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      {/* Active Status Badge */}
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        workflow.active 
                          ? 'bg-success/20 text-success' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        {workflow.active ? 'Active' : 'Inactive'}
                      </span>

                      {/* Delete Button */}
                      {workflows.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Delete workflow "${workflow.name}"?`)) {
                              onDeleteWorkflow(workflow.id);
                            }
                          }}
                          className="p-2 hover:bg-error/20 rounded text-error transition-colors"
                          title="Delete workflow"
                        >
                          <Icon name="Trash2" size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Current Workflow Indicator */}
                  {currentWorkflow?.id === workflow.id && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <span className="text-xs text-primary font-medium flex items-center">
                        <Icon name="Check" size={14} className="mr-1" />
                        Currently editing
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="text-xs text-muted-foreground">
            <p>💡 Tip: Activate workflows to enable them in your API. You can have multiple workflows but only active ones will be deployed.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowManager;
