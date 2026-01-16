import React, { useState } from 'react';
import Icon from '../AppIcon';
import Button from './Button';
import Input from './Input';
import Select from './Select';

const CreateProjectModal = ({ isOpen, onClose, onCreateProject }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'rest',
    framework: 'Express.js',
    database: 'PostgreSQL'
  });
  
  const [errors, setErrors] = useState({});

  const projectTypes = [
    { value: 'rest', label: 'REST API' },
    { value: 'graphql', label: 'GraphQL API' },
    { value: 'microservices', label: 'Microservices' }
  ];

  const frameworks = [
    { value: 'Express.js', label: 'Express.js (Node.js)' },
    { value: 'FastAPI', label: 'FastAPI (Python)' },
    { value: 'Spring Boot', label: 'Spring Boot (Java)' },
    { value: 'ASP.NET', label: 'ASP.NET (C#)' }
  ];

  const databases = [
    { value: 'PostgreSQL', label: 'PostgreSQL' },
    { value: 'MongoDB', label: 'MongoDB' },
    { value: 'MySQL', label: 'MySQL' },
    { value: 'SQLite', label: 'SQLite' }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData?.name?.trim()) {
      newErrors.name = 'Project name is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    
    if (!validateForm()) return;
    
    onCreateProject({
      name: formData?.name?.trim(),
      description: formData?.description?.trim(),
      type: formData?.type,
      framework: formData?.framework,
      database: formData?.database
    });
    
    // Reset form
    setFormData({
      name: '',
      description: '',
      type: 'rest',
      framework: 'Express.js',
      database: 'PostgreSQL'
    });
    setErrors({});
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors?.[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-300 p-4">
      <div className="bg-card border border-border rounded-lg shadow-elevation-3 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Create New Project</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <Icon name="X" size={16} />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Project Name"
            placeholder="Enter project name"
            value={formData?.name}
            onChange={(e) => handleInputChange('name', e?.target?.value)}
            error={errors?.name}
            required
          />
          
          <Input
            label="Description"
            placeholder="Brief description of your project"
            value={formData?.description}
            onChange={(e) => handleInputChange('description', e?.target?.value)}
          />
          
          <Select
            label="Project Type"
            options={projectTypes}
            value={formData?.type}
            onChange={(value) => handleInputChange('type', value)}
          />
          
          <Select
            label="Framework"
            options={frameworks}
            value={formData?.framework}
            onChange={(value) => handleInputChange('framework', value)}
          />
          
          <Select
            label="Database"
            options={databases}
            value={formData?.database}
            onChange={(value) => handleInputChange('database', value)}
          />
          
          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              iconName="Plus"
              iconPosition="left"
            >
              Create Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;