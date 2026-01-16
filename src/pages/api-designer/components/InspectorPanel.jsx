import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const InspectorPanel = ({ selectedNode, onNodeUpdate, onNodeDelete, onClose, isCollapsed = false }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [codePreview, setCodePreview] = useState('');
  const [editingParam, setEditingParam] = useState(null);
  const [showAddParam, setShowAddParam] = useState(false);
  const [newParam, setNewParam] = useState({ name: '', type: 'string', required: false, description: '', in: 'query' });
  
  const tabs = [
    { id: 'general', name: 'General', icon: 'Settings' },
    { id: 'parameters', name: 'Parameters', icon: 'Sliders' },
    { id: 'schema', name: 'Schema', icon: 'Braces' },
    { id: 'security', name: 'Security', icon: 'Shield' },
    { id: 'code', name: 'Code', icon: 'Code' }
  ];

  const httpMethods = [
    { value: 'GET', label: 'GET' },
    { value: 'POST', label: 'POST' },
    { value: 'PUT', label: 'PUT' },
    { value: 'PATCH', label: 'PATCH' },
    { value: 'DELETE', label: 'DELETE' }
  ];

  const parameterTypes = [
    { value: 'string', label: 'String' },
    { value: 'number', label: 'Number' },
    { value: 'boolean', label: 'Boolean' },
    { value: 'array', label: 'Array' },
    { value: 'object', label: 'Object' },
    { value: 'file', label: 'File' }
  ];

  const parameterLocations = [
    { value: 'query', label: 'Query Parameter' },
    { value: 'path', label: 'Path Parameter' },
    { value: 'header', label: 'Header' },
    { value: 'body', label: 'Request Body' },
    { value: 'formData', label: 'Form Data' }
  ];

  const authTypes = [
    { value: 'none', label: 'No Authentication' },
    { value: 'basic', label: 'Basic Auth' },
    { value: 'bearer', label: 'Bearer Token' },
    { value: 'apikey', label: 'API Key' },
    { value: 'oauth2', label: 'OAuth 2.0' },
    { value: 'jwt', label: 'JWT' }
  ];

  const securityScopes = [
    { value: 'read', label: 'Read' },
    { value: 'write', label: 'Write' },
    { value: 'admin', label: 'Admin' },
    { value: 'delete', label: 'Delete' }
  ];

  const getNodeType = () => {
    if (selectedNode?.data?.graphqlType) return 'graphql';
    if (selectedNode?.data?.microserviceType) return 'microservice';
    if (selectedNode?.data?.databaseType) return 'database';
    return 'http';
  };

  const getNodeTypeConfig = () => {
    const nodeTypes = {
      // HTTP Methods
      get: {
        label: 'GET Request',
        parameters: [
          { name: 'endpoint', label: 'Endpoint Path', type: 'text', placeholder: '/api/users' },
          { name: 'queryParams', label: 'Query Parameters', type: 'keyvalue' },
          { name: 'headers', label: 'Headers', type: 'keyvalue' },
          { name: 'cache', label: 'Cache Duration (seconds)', type: 'number', placeholder: '60' },
          { name: 'timeout', label: 'Request Timeout (ms)', type: 'number', placeholder: '5000' },
        ]
      },
      post: {
        label: 'POST Request',
        parameters: [
          { name: 'endpoint', label: 'Endpoint Path', type: 'text', placeholder: '/api/users' },
          { name: 'bodySchema', label: 'Request Body Schema', type: 'textarea' },
          { name: 'headers', label: 'Headers', type: 'keyvalue' },
          { name: 'validation', label: 'Body Validation', type: 'text', placeholder: 'Required' },
        ]
      },
      put: {
        label: 'PUT Request',
        parameters: [
          { name: 'endpoint', label: 'Endpoint Path', type: 'text', placeholder: '/api/users/:id' },
          { name: 'bodySchema', label: 'Request Body Schema', type: 'textarea' },
          { name: 'idempotent', label: 'Idempotent', type: 'checkbox' },
        ]
      },
      patch: {
        label: 'PATCH Request',
        parameters: [
          { name: 'endpoint', label: 'Endpoint Path', type: 'text', placeholder: '/api/users/:id' },
          { name: 'partialBody', label: 'Partial Update Schema', type: 'textarea' },
          { name: 'allowedFields', label: 'Allowed Fields', type: 'text', placeholder: 'name, email, phone' },
        ]
      },
      delete: {
        label: 'DELETE Request',
        parameters: [
          { name: 'endpoint', label: 'Endpoint Path', type: 'text', placeholder: '/api/users/:id' },
          { name: 'softDelete', label: 'Soft Delete', type: 'checkbox' },
          { name: 'cascadeDelete', label: 'Cascade Delete', type: 'checkbox' },
        ]
      },
      // GraphQL
      query: {
        label: 'GraphQL Query',
        parameters: [
          { name: 'queryName', label: 'Query Name', type: 'text', placeholder: 'getUsers' },
          { name: 'fields', label: 'Return Fields', type: 'text', placeholder: 'id, name, email' },
          { name: 'arguments', label: 'Query Arguments', type: 'text', placeholder: 'id: ID!, limit: Int' },
          { name: 'resolverPath', label: 'Resolver Function', type: 'text', placeholder: 'resolvers.getUsers' },
        ]
      },
      mutation: {
        label: 'GraphQL Mutation',
        parameters: [
          { name: 'mutationName', label: 'Mutation Name', type: 'text', placeholder: 'createUser' },
          { name: 'input', label: 'Input Type', type: 'text', placeholder: 'CreateUserInput' },
          { name: 'returnType', label: 'Return Type', type: 'text', placeholder: 'User' },
        ]
      },
      subscription: {
        label: 'GraphQL Subscription',
        parameters: [
          { name: 'subscriptionName', label: 'Subscription Name', type: 'text', placeholder: 'userUpdated' },
          { name: 'trigger', label: 'Event Trigger', type: 'text', placeholder: 'USER_UPDATED' },
          { name: 'filter', label: 'Filter Expression', type: 'text' },
        ]
      },
      // Database
      table: {
        label: 'Database Table',
        parameters: [
          { name: 'tableName', label: 'Table Name', type: 'text', placeholder: 'users' },
          { name: 'columns', label: 'Columns (JSON)', type: 'textarea', placeholder: '{"id": "INT", "name": "VARCHAR(255)"}' },
          { name: 'primaryKey', label: 'Primary Key', type: 'text', placeholder: 'id' },
          { name: 'indexes', label: 'Indexes', type: 'text', placeholder: 'email, username' },
        ]
      },
      view: {
        label: 'Database View',
        parameters: [
          { name: 'viewName', label: 'View Name', type: 'text', placeholder: 'user_profiles' },
          { name: 'query', label: 'SQL Query', type: 'textarea', placeholder: 'SELECT * FROM users WHERE active = 1' },
          { name: 'materialized', label: 'Materialized View', type: 'checkbox' },
        ]
      },
      storedprocedure: {
        label: 'Stored Procedure',
        parameters: [
          { name: 'procedureName', label: 'Procedure Name', type: 'text', placeholder: 'sp_getUsers' },
          { name: 'parameters', label: 'Parameters', type: 'text', placeholder: '@userId INT, @status VARCHAR(50)' },
          { name: 'sqlCode', label: 'SQL Code', type: 'textarea', placeholder: 'SELECT * FROM users WHERE id = @userId' },
        ]
      },
      // Microservices
      service: {
        label: 'Microservice',
        parameters: [
          { name: 'serviceName', label: 'Service Name', type: 'text', placeholder: 'user-service' },
          { name: 'port', label: 'Port', type: 'number', placeholder: '3001' },
          { name: 'healthCheck', label: 'Health Check Path', type: 'text', placeholder: '/health' },
          { name: 'replicas', label: 'Number of Replicas', type: 'number', placeholder: '3' },
        ]
      },
      gateway: {
        label: 'API Gateway',
        parameters: [
          { name: 'gatewayName', label: 'Gateway Name', type: 'text', placeholder: 'main-gateway' },
          { name: 'routes', label: 'Route Mappings', type: 'textarea', placeholder: '/users -> user-service:3001' },
          { name: 'rateLimiting', label: 'Rate Limit (req/min)', type: 'number', placeholder: '100' },
          { name: 'cors', label: 'Enable CORS', type: 'checkbox' },
        ]
      },
      loadbalancer: {
        label: 'Load Balancer',
        parameters: [
          { name: 'algorithm', label: 'Algorithm', type: 'text', placeholder: 'Round Robin' },
          { name: 'targetServices', label: 'Target Services', type: 'text', placeholder: 'service1:3001, service2:3002' },
          { name: 'healthCheckInterval', label: 'Health Check Interval (s)', type: 'number', placeholder: '30' },
        ]
      },
      // Auth
      jwt: {
        label: 'JWT Authentication',
        parameters: [
          { name: 'secret', label: 'JWT Secret', type: 'password', placeholder: 'your-secret-key' },
          { name: 'expiresIn', label: 'Token Expiry', type: 'text', placeholder: '1h' },
          { name: 'algorithm', label: 'Algorithm', type: 'text', placeholder: 'HS256' },
        ]
      },
      oauth: {
        label: 'OAuth 2.0',
        parameters: [
          { name: 'provider', label: 'Provider', type: 'text', placeholder: 'Google' },
          { name: 'clientId', label: 'Client ID', type: 'text' },
          { name: 'clientSecret', label: 'Client Secret', type: 'password' },
          { name: 'callbackUrl', label: 'Callback URL', type: 'text', placeholder: '/auth/callback' },
        ]
      },
      apikey: {
        label: 'API Key Authentication',
        parameters: [
          { name: 'headerName', label: 'Header Name', type: 'text', placeholder: 'X-API-Key' },
          { name: 'keyPattern', label: 'Key Pattern', type: 'text', placeholder: '^[a-zA-Z0-9]{32}$' },
          { name: 'rateLimited', label: 'Rate Limited', type: 'checkbox' },
        ]
      },
      // AI Agents
      'openai-gpt': {
        label: 'OpenAI GPT',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-...' },
          { name: 'model', label: 'Model', type: 'select', options: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'] },
          { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '0.7', min: 0, max: 2, step: 0.1 },
          { name: 'maxTokens', label: 'Max Tokens', type: 'number', placeholder: '2000' },
          { name: 'systemPrompt', label: 'System Prompt', type: 'textarea', placeholder: 'You are a helpful assistant...' },
          { name: 'topP', label: 'Top P', type: 'number', placeholder: '1', min: 0, max: 1, step: 0.1 },
        ]
      },
      'anthropic-claude': {
        label: 'Anthropic Claude',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'sk-ant-...' },
          { name: 'model', label: 'Model', type: 'select', options: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'] },
          { name: 'maxTokens', label: 'Max Tokens', type: 'number', placeholder: '4096' },
          { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '1', min: 0, max: 1, step: 0.1 },
          { name: 'systemPrompt', label: 'System Prompt', type: 'textarea', placeholder: 'You are Claude...' },
        ]
      },
      'google-gemini': {
        label: 'Google Gemini',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'AIza...' },
          { name: 'model', label: 'Model', type: 'select', options: ['gemini-pro', 'gemini-pro-vision', 'gemini-ultra'] },
          { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '0.9', min: 0, max: 2, step: 0.1 },
          { name: 'topK', label: 'Top K', type: 'number', placeholder: '40' },
          { name: 'topP', label: 'Top P', type: 'number', placeholder: '0.95', min: 0, max: 1, step: 0.05 },
          { name: 'safetySettings', label: 'Safety Settings', type: 'select', options: ['BLOCK_NONE', 'BLOCK_MEDIUM_AND_ABOVE', 'BLOCK_LOW_AND_ABOVE'] },
        ]
      },
      'azure-openai': {
        label: 'Azure OpenAI',
        parameters: [
          { name: 'endpoint', label: 'Endpoint', type: 'text', placeholder: 'https://your-resource.openai.azure.com/' },
          { name: 'apiKey', label: 'API Key', type: 'password' },
          { name: 'deploymentName', label: 'Deployment Name', type: 'text', placeholder: 'gpt-4' },
          { name: 'apiVersion', label: 'API Version', type: 'text', placeholder: '2024-02-01' },
          { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '0.7', min: 0, max: 2, step: 0.1 },
          { name: 'maxTokens', label: 'Max Tokens', type: 'number', placeholder: '2000' },
        ]
      },
      'huggingface': {
        label: 'HuggingFace',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'hf_...' },
          { name: 'model', label: 'Model', type: 'text', placeholder: 'mistralai/Mixtral-8x7B-Instruct-v0.1' },
          { name: 'temperature', label: 'Temperature', type: 'number', placeholder: '0.7', min: 0, max: 2, step: 0.1 },
          { name: 'maxNewTokens', label: 'Max New Tokens', type: 'number', placeholder: '500' },
          { name: 'waitForModel', label: 'Wait for Model', type: 'checkbox' },
        ]
      },
      'ai-agent': {
        label: 'AI Agent',
        parameters: [
          { name: 'agentName', label: 'Agent Name', type: 'text', placeholder: 'My AI Agent' },
          { name: 'llmProvider', label: 'LLM Provider', type: 'select', options: ['OpenAI', 'Anthropic', 'Google', 'Azure', 'HuggingFace'] },
          { name: 'systemPrompt', label: 'System Prompt', type: 'textarea', placeholder: 'Define agent behavior...' },
          { name: 'tools', label: 'Available Tools', type: 'textarea', placeholder: 'List of tools/functions the agent can use' },
          { name: 'maxIterations', label: 'Max Iterations', type: 'number', placeholder: '10' },
          { name: 'memory', label: 'Enable Memory', type: 'checkbox' },
        ]
      },
      'ai-embeddings': {
        label: 'AI Embeddings',
        parameters: [
          { name: 'provider', label: 'Provider', type: 'select', options: ['OpenAI', 'Google', 'HuggingFace', 'Cohere'] },
          { name: 'apiKey', label: 'API Key', type: 'password' },
          { name: 'model', label: 'Model', type: 'text', placeholder: 'text-embedding-ada-002' },
          { name: 'dimensions', label: 'Dimensions', type: 'number', placeholder: '1536' },
          { name: 'batchSize', label: 'Batch Size', type: 'number', placeholder: '100' },
        ]
      },
      'ai-vision': {
        label: 'AI Vision',
        parameters: [
          { name: 'provider', label: 'Provider', type: 'select', options: ['OpenAI GPT-4V', 'Google Gemini Vision', 'Azure Computer Vision'] },
          { name: 'apiKey', label: 'API Key', type: 'password' },
          { name: 'detailLevel', label: 'Detail Level', type: 'select', options: ['auto', 'low', 'high'] },
          { name: 'maxImages', label: 'Max Images', type: 'number', placeholder: '10' },
          { name: 'prompt', label: 'Analysis Prompt', type: 'textarea', placeholder: 'Describe what you see in detail...' },
        ]
      },
      'ai-speech': {
        label: 'AI Speech',
        parameters: [
          { name: 'provider', label: 'Provider', type: 'select', options: ['OpenAI Whisper', 'Google Speech', 'Azure Speech', 'ElevenLabs'] },
          { name: 'apiKey', label: 'API Key', type: 'password' },
          { name: 'mode', label: 'Mode', type: 'select', options: ['speech-to-text', 'text-to-speech'] },
          { name: 'language', label: 'Language', type: 'text', placeholder: 'en-US' },
          { name: 'voice', label: 'Voice (TTS)', type: 'text', placeholder: 'alloy' },
        ]
      },
      // 3rd Party Integrations
      'stripe': {
        label: 'Stripe Payment',
        parameters: [
          { name: 'secretKey', label: 'Secret Key', type: 'password', placeholder: 'sk_test_...' },
          { name: 'publishableKey', label: 'Publishable Key', type: 'text', placeholder: 'pk_test_...' },
          { name: 'action', label: 'Action', type: 'select', options: ['create-payment', 'create-customer', 'create-subscription', 'refund'] },
          { name: 'currency', label: 'Currency', type: 'text', placeholder: 'usd' },
          { name: 'webhookSecret', label: 'Webhook Secret', type: 'password', placeholder: 'whsec_...' },
        ]
      },
      'paypal': {
        label: 'PayPal',
        parameters: [
          { name: 'clientId', label: 'Client ID', type: 'text' },
          { name: 'clientSecret', label: 'Client Secret', type: 'password' },
          { name: 'mode', label: 'Mode', type: 'select', options: ['sandbox', 'live'] },
          { name: 'action', label: 'Action', type: 'select', options: ['create-order', 'capture-payment', 'refund'] },
        ]
      },
      'twilio': {
        label: 'Twilio',
        parameters: [
          { name: 'accountSid', label: 'Account SID', type: 'text', placeholder: 'AC...' },
          { name: 'authToken', label: 'Auth Token', type: 'password' },
          { name: 'phoneNumber', label: 'From Phone Number', type: 'text', placeholder: '+1234567890' },
          { name: 'action', label: 'Action', type: 'select', options: ['send-sms', 'make-call', 'send-whatsapp'] },
        ]
      },
      'sendgrid': {
        label: 'SendGrid',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'SG...' },
          { name: 'fromEmail', label: 'From Email', type: 'text', placeholder: 'noreply@example.com' },
          { name: 'fromName', label: 'From Name', type: 'text', placeholder: 'Your App' },
          { name: 'templateId', label: 'Template ID', type: 'text', placeholder: 'd-...' },
        ]
      },
      'mailchimp': {
        label: 'Mailchimp',
        parameters: [
          { name: 'apiKey', label: 'API Key', type: 'password' },
          { name: 'serverPrefix', label: 'Server Prefix', type: 'text', placeholder: 'us1' },
          { name: 'listId', label: 'Audience/List ID', type: 'text' },
          { name: 'action', label: 'Action', type: 'select', options: ['add-subscriber', 'update-subscriber', 'send-campaign'] },
        ]
      },
      'slack': {
        label: 'Slack',
        parameters: [
          { name: 'botToken', label: 'Bot Token', type: 'password', placeholder: 'xoxb-...' },
          { name: 'channel', label: 'Channel', type: 'text', placeholder: '#general' },
          { name: 'action', label: 'Action', type: 'select', options: ['send-message', 'upload-file', 'create-channel'] },
        ]
      },
      'discord': {
        label: 'Discord',
        parameters: [
          { name: 'botToken', label: 'Bot Token', type: 'password' },
          { name: 'guildId', label: 'Server ID', type: 'text' },
          { name: 'channelId', label: 'Channel ID', type: 'text' },
          { name: 'action', label: 'Action', type: 'select', options: ['send-message', 'create-embed', 'add-role'] },
        ]
      },
      'aws-s3': {
        label: 'AWS S3',
        parameters: [
          { name: 'accessKeyId', label: 'Access Key ID', type: 'text' },
          { name: 'secretAccessKey', label: 'Secret Access Key', type: 'password' },
          { name: 'region', label: 'Region', type: 'text', placeholder: 'us-east-1' },
          { name: 'bucket', label: 'Bucket Name', type: 'text' },
          { name: 'action', label: 'Action', type: 'select', options: ['upload', 'download', 'delete', 'list'] },
        ]
      },
      'google-drive': {
        label: 'Google Drive',
        parameters: [
          { name: 'clientId', label: 'Client ID', type: 'text' },
          { name: 'clientSecret', label: 'Client Secret', type: 'password' },
          { name: 'refreshToken', label: 'Refresh Token', type: 'password' },
          { name: 'action', label: 'Action', type: 'select', options: ['upload', 'download', 'list-files', 'create-folder'] },
        ]
      },
      'shopify': {
        label: 'Shopify',
        parameters: [
          { name: 'shopName', label: 'Shop Name', type: 'text', placeholder: 'your-shop' },
          { name: 'accessToken', label: 'Access Token', type: 'password' },
          { name: 'apiVersion', label: 'API Version', type: 'text', placeholder: '2024-01' },
          { name: 'action', label: 'Action', type: 'select', options: ['get-products', 'create-product', 'get-orders', 'update-inventory'] },
        ]
      },
      'github': {
        label: 'GitHub',
        parameters: [
          { name: 'accessToken', label: 'Personal Access Token', type: 'password', placeholder: 'ghp_...' },
          { name: 'owner', label: 'Repository Owner', type: 'text' },
          { name: 'repo', label: 'Repository Name', type: 'text' },
          { name: 'action', label: 'Action', type: 'select', options: ['get-repos', 'create-issue', 'create-pr', 'get-commits'] },
        ]
      },
      'firebase': {
        label: 'Firebase',
        parameters: [
          { name: 'projectId', label: 'Project ID', type: 'text' },
          { name: 'serviceAccountKey', label: 'Service Account Key (JSON)', type: 'textarea' },
          { name: 'service', label: 'Service', type: 'select', options: ['Firestore', 'Realtime Database', 'Auth', 'Storage', 'Cloud Functions'] },
          { name: 'action', label: 'Action', type: 'select', options: ['read', 'write', 'delete', 'query'] },
        ]
      },
    };
    
    return nodeTypes[selectedNode?.type] || {
      label: selectedNode?.name || 'Node',
      parameters: [
        { name: 'endpoint', label: 'Endpoint', type: 'text', placeholder: '/api/endpoint' },
      ]
    };
  };

  const nodeTypeConfig = getNodeTypeConfig();

  const handleFieldUpdate = (field, value) => {
    if (!selectedNode || !onNodeUpdate) return;

    const updatedNode = {
      ...selectedNode,
      data: {
        ...selectedNode?.data,
        [field]: value
      }
    };

    onNodeUpdate(updatedNode);
  };

  // Parameter CRUD operations
  const handleAddParameter = () => {
    if (!selectedNode || !onNodeUpdate) return;
    
    const updatedParameters = [...(selectedNode?.data?.parameters || []), { ...newParam, id: Date.now() }];
    const updatedNode = {
      ...selectedNode,
      data: {
        ...selectedNode?.data,
        parameters: updatedParameters
      }
    };
    
    onNodeUpdate(updatedNode);
    setNewParam({ name: '', type: 'string', required: false, description: '', in: 'query' });
    setShowAddParam(false);
  };

  const handleUpdateParameter = (paramIndex, updatedParam) => {
    if (!selectedNode || !onNodeUpdate) return;
    
    const updatedParameters = [...(selectedNode?.data?.parameters || [])];
    updatedParameters[paramIndex] = updatedParam;
    
    const updatedNode = {
      ...selectedNode,
      data: {
        ...selectedNode?.data,
        parameters: updatedParameters
      }
    };
    
    onNodeUpdate(updatedNode);
    setEditingParam(null);
  };

  const handleDeleteParameter = (paramIndex) => {
    if (!selectedNode || !onNodeUpdate) return;
    
    const updatedParameters = [...(selectedNode?.data?.parameters || [])];
    updatedParameters.splice(paramIndex, 1);
    
    const updatedNode = {
      ...selectedNode,
      data: {
        ...selectedNode?.data,
        parameters: updatedParameters
      }
    };
    
    onNodeUpdate(updatedNode);
  };

  // Code generation
  const generateCode = () => {
    if (!selectedNode) return '';

    const nodeType = getNodeType();
    
    if (nodeType === 'graphql') {
      return generateGraphQLCode();
    } else if (nodeType === 'microservice') {
      return generateMicroserviceCode();
    } else if (nodeType === 'database') {
      return generateDatabaseCode();
    } else {
      return generateHTTPCode();
    }
  };

  const generateHTTPCode = () => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    
    return `// Express.js Route Handler
app.${method?.toLowerCase()}('${endpoint}', async (req, res) => {
  try {
    // Request validation
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.details 
      });
    }

    // Business logic here
    const result = await processRequest(value);
    
    // Success response
    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});`;
  };

  const generateGraphQLCode = () => {
    const graphqlType = selectedNode?.data?.graphqlType || 'query';
    const endpoint = selectedNode?.data?.endpoint || 'query { users }';
    
    return `// GraphQL ${graphqlType.charAt(0).toUpperCase() + graphqlType.slice(1)}
const typeDefs = gql\`
  ${graphqlType} {
    ${endpoint.replace(/^[^{]*{/, '').replace(/}$/, '')}
  }
\`;

const resolvers = {
  ${graphqlType}: {
    ${endpoint.match(/\w+/)?.[0] || 'users'}: async (parent, args, context) => {
      try {
        // Implementation here
        return await getUsers(args);
      } catch (error) {
        throw new Error(\`Failed to fetch users: \${error.message}\`);
      }
    }
  }
};`;
  };

  const generateMicroserviceCode = () => {
    const microserviceType = selectedNode?.data?.microserviceType || 'service';
    const endpoint = selectedNode?.data?.endpoint || '/api/service';
    
    return `// Microservice Implementation
const express = require('express');
const app = express();

app.use(express.json());

app.get('${endpoint}', async (req, res) => {
  try {
    const result = await processServiceRequest(req.query);
    res.json({
      success: true,
      data: result,
      service: '${selectedNode?.name}',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Service error',
      message: error.message
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(\`${selectedNode?.name} service running on port \${PORT}\`);
});`;
  };

  const generateDatabaseCode = () => {
    const databaseType = selectedNode?.data?.databaseType || 'table';
    const tableName = selectedNode?.data?.endpoint || 'table';
    
    return `-- Database Table Schema
CREATE TABLE ${tableName} (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_${tableName}_email ON ${tableName}(email);
CREATE INDEX idx_${tableName}_created_at ON ${tableName}(created_at);`;
  };

  // Update code preview when tab changes
  useEffect(() => {
    if (activeTab === 'code') {
      setCodePreview(generateCode());
    }
  }, [activeTab, selectedNode]);

  // Helper functions for code generation
  const generateCodeForLanguage = (language) => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    const nodeName = selectedNode?.name || 'Endpoint';
    
    switch (language) {
      case 'fastapi':
        return `# FastAPI Implementation\nfrom fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\n@app.${method.toLowerCase()}("${endpoint}")\nasync def ${nodeName.toLowerCase().replace(/\s+/g, '_')}():\n    try:\n        # Implementation here\n        return {\n            "success": True,\n            "data": {},\n            "timestamp": datetime.now().isoformat()\n        }\n    except Exception as e:\n        raise HTTPException(status_code=500, detail=str(e))`;
      
      case 'spring':
        return `// Spring Boot Controller\n@RestController\n@RequestMapping("/api")\npublic class ${nodeName.replace(/\s+/g, '')}Controller {\n\n    @${method.charAt(0).toUpperCase() + method.slice(1).toLowerCase()}Mapping("${endpoint.replace('/api', '')}")\n    public ResponseEntity<?> ${nodeName.toLowerCase().replace(/\s+/g, '')}() {\n        try {\n            // Implementation here\n            Map<String, Object> response = new HashMap<>();\n            response.put("success", true);\n            response.put("data", new Object());\n            response.put("timestamp", Instant.now().toString());\n            \n            return ResponseEntity.ok(response);\n        } catch (Exception e) {\n            return ResponseEntity.status(500).body(\n                Map.of("error", "Internal server error", "message", e.getMessage())\n            );\n        }\n    }\n}`;
      
      case 'aspnet':
        return `// ASP.NET Core Controller\n[ApiController]\n[Route("api")]\npublic class ${nodeName.replace(/\s+/g, '')}Controller : ControllerBase\n{\n    [Http${method.charAt(0).toUpperCase() + method.slice(1).toLowerCase()}("${endpoint.replace('/api/', '')}")]\n    public async Task<IActionResult> ${nodeName.replace(/\s+/g, '')}()\n    {\n        try\n        {\n            // Implementation here\n            var response = new\n            {\n                success = true,\n                data = new object(),\n                timestamp = DateTime.UtcNow.ToString("O")\n            };\n            \n            return Ok(response);\n        }\n        catch (Exception ex)\n        {\n            return StatusCode(500, new\n            {\n                error = "Internal server error",\n                message = ex.Message\n            });\n        }\n    }\n}`;
      
      case 'client':
        return generateJavaScriptExample();
      
      default:
        return generateHTTPCode();
    }
  };

  const generateCurlExample = () => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    const params = selectedNode?.data?.parameters || [];
    
    let curl = `curl -X ${method} \\\n  'https://api.example.com${endpoint}'`;
    
    if (selectedNode?.data?.authType === 'bearer') {
      curl += ` \\\n  -H 'Authorization: Bearer YOUR_TOKEN'`;
    } else if (selectedNode?.data?.authType === 'apikey') {
      curl += ` \\\n  -H '${selectedNode?.data?.apiKeyName || 'X-API-Key'}: YOUR_API_KEY'`;
    }
    
    curl += ` \\\n  -H 'Content-Type: application/json'`;
    
    if (method !== 'GET' && params.some(p => p.in === 'body')) {
      curl += ` \\\n  -d '{\n    "example": "data"\n  }'`;
    }
    
    return curl;
  };

  const generateJavaScriptExample = () => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    
    return `// JavaScript Fetch Example\nconst response = await fetch('https://api.example.com${endpoint}', {\n  method: '${method}',\n  headers: {\n    'Content-Type': 'application/json',${selectedNode?.data?.authType === 'bearer' ? "\n    'Authorization': 'Bearer YOUR_TOKEN'," : selectedNode?.data?.authType === 'apikey' ? "\n    '" + (selectedNode?.data?.apiKeyName || 'X-API-Key') + "': 'YOUR_API_KEY'," : ''}\n  },${method !== 'GET' ? "\n  body: JSON.stringify({\n    example: 'data'\n  })" : ''}\n});\n\nconst data = await response.json();\nconsole.log(data);`;
  };

  const generatePythonExample = () => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    
    let headers = "{'Content-Type': 'application/json'";
    if (selectedNode?.data?.authType === 'bearer') {
      headers += ", 'Authorization': 'Bearer YOUR_TOKEN'";
    } else if (selectedNode?.data?.authType === 'apikey') {
      headers += `, '${selectedNode?.data?.apiKeyName || 'X-API-Key'}': 'YOUR_API_KEY'`;
    }
    headers += "}";
    
    return `# Python Requests Example\nimport requests\n\nurl = 'https://api.example.com${endpoint}'\nheaders = ${headers}\n${method !== 'GET' ? "data = {'example': 'data'}\n" : ''}\nresponse = requests.${method.toLowerCase()}(url, headers=headers${method !== 'GET' ? ', json=data' : ''})\n\nif response.status_code == 200:\n    data = response.json()\n    print(data)\nelse:\n    print(f'Error: {response.status_code} - {response.text}')`;
  };

  const generateOpenApiSpec = () => {
    const method = selectedNode?.data?.method || 'GET';
    const endpoint = selectedNode?.data?.endpoint || '/api/endpoint';
    const params = selectedNode?.data?.parameters || [];
    
    return {
      openapi: '3.0.0',
      info: {
        title: selectedNode?.name || 'API Endpoint',
        version: '1.0.0',
        description: selectedNode?.data?.description || 'Generated API endpoint'
      },
      paths: {
        [endpoint]: {
          [method.toLowerCase()]: {
            summary: selectedNode?.name || 'API Endpoint',
            description: selectedNode?.data?.description || 'Generated API endpoint',
            parameters: params.filter(p => p.in !== 'body').map(p => ({
              name: p.name,
              in: p.in,
              required: p.required,
              schema: { type: p.type },
              description: p.description
            })),
            requestBody: params.some(p => p.in === 'body') ? {
              content: {
                'application/json': {
                  schema: JSON.parse(selectedNode?.data?.requestSchema || '{"type": "object"}')
                }
              }
            } : undefined,
            responses: {
              '200': {
                description: 'Successful response',
                content: {
                  'application/json': {
                    schema: JSON.parse(selectedNode?.data?.responseSchema || '{"type": "object"}')
                  }
                }
              },
              '400': {
                description: 'Bad request',
                content: {
                  'application/json': {
                    schema: JSON.parse(selectedNode?.data?.errorSchema || '{"type": "object"}')
                  }
                }
              }
            },
            security: selectedNode?.data?.authType && selectedNode?.data?.authType !== 'none' ? [
              { [selectedNode?.data?.authType]: selectedNode?.data?.requiredScopes || [] }
            ] : []
          }
        }
      }
    };
  };

  const renderGeneralTab = () => {
    const nodeType = getNodeType();
    
    return (
      <div className="p-4 space-y-4">
        {/* Node Naming Section */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-foreground flex items-center space-x-2">
            <Icon name="Tag" size={16} className="text-primary" />
            <span>Node Name</span>
          </label>
          <Input
            value={selectedNode?.name || ''}
            onChange={(e) => {
              const updatedNode = { ...selectedNode, name: e.target.value };
              if (onNodeUpdate) onNodeUpdate(updatedNode);
            }}
            placeholder="Enter node name"
            className="font-medium"
          />
          <p className="text-xs text-muted-foreground">Give this node a descriptive name</p>
        </div>

        {/* Node Type Display */}
        <div className="p-3 bg-muted/30 rounded-lg border border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 ${selectedNode?.color} rounded flex items-center justify-center`}>
                <Icon name={selectedNode?.icon} size={16} color="white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Node Type</p>
                <p className="text-sm font-semibold text-foreground">{nodeTypeConfig.label}</p>
              </div>
            </div>
            <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium">
              {selectedNode?.type?.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Type-Specific Parameters */}
        <div className="space-y-3 pt-2">
          <label className="text-sm font-semibold text-foreground flex items-center space-x-2">
            <Icon name="Settings" size={16} className="text-primary" />
            <span>Configuration</span>
          </label>
          
          {nodeTypeConfig.parameters.map((param, index) => (
            <div key={index} className="space-y-1.5">
              <label className="text-xs font-medium text-foreground flex items-center justify-between">
                <span>{param.label}</span>
                {param.type === 'checkbox' && (
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.[param.name] || false}
                    onChange={(e) => handleFieldUpdate(param.name, e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                )}
              </label>
              
              {param.type === 'text' && (
                <Input
                  value={selectedNode?.data?.[param.name] || ''}
                  onChange={(e) => handleFieldUpdate(param.name, e.target.value)}
                  placeholder={param.placeholder}
                  className="text-sm"
                />
              )}
              
              {param.type === 'number' && (
                <Input
                  type="number"
                  value={selectedNode?.data?.[param.name] || ''}
                  onChange={(e) => handleFieldUpdate(param.name, e.target.value)}
                  placeholder={param.placeholder}
                  className="text-sm"
                />
              )}
              
              {param.type === 'password' && (
                <Input
                  type="password"
                  value={selectedNode?.data?.[param.name] || ''}
                  onChange={(e) => handleFieldUpdate(param.name, e.target.value)}
                  placeholder={param.placeholder}
                  className="text-sm"
                />
              )}
              
              {param.type === 'textarea' && (
                <textarea
                  value={selectedNode?.data?.[param.name] || ''}
                  onChange={(e) => handleFieldUpdate(param.name, e.target.value)}
                  placeholder={param.placeholder}
                  className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] font-mono"
                />
              )}
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="space-y-2 pt-2">
          <label className="text-sm font-semibold text-foreground flex items-center space-x-2">
            <Icon name="FileText" size={16} className="text-primary" />
            <span>Description</span>
          </label>
          <textarea
            value={selectedNode?.data?.description || ''}
            onChange={(e) => handleFieldUpdate('description', e.target.value)}
            placeholder="Add a description for this node..."
            className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-[60px]"
          />
        </div>

        {/* Node ID (Read-only) */}
        <div className="space-y-1.5 pt-2 border-t border-border">
          <label className="text-xs font-medium text-muted-foreground">Node ID</label>
          <Input
            value={selectedNode?.id || ''}
            disabled
            className="bg-muted/50 text-muted-foreground text-xs font-mono"
          />
        </div>
      </div>
    );
  };

  if (isCollapsed) {
    return null; // Don't render anything when collapsed from parent
  }

  if (!selectedNode) {
    return (
      <div 
        ref={panelRef}
        className="fixed bg-surface border border-border rounded-lg shadow-2xl z-50 flex items-center justify-center"
        style={{
          left: position.x,
          top: position.y,
          width: 300,
          height: 200
        }}
      >
        <div className="text-center max-w-xs px-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="MousePointer" size={32} className="text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            Select a Component
          </h3>
          <p className="text-sm text-muted-foreground">
            Click on any component in the canvas to view and edit its properties.
          </p>
        </div>
        
        {/* Drag Handle for empty state */}
        <div 
          ref={dragHandleRef}
          onMouseDown={handleDragStart}
          className="absolute top-2 right-2 w-6 h-6 cursor-move hover:bg-muted rounded flex items-center justify-center"
        >
          <Icon name="Move" size={14} className="text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Minimized state
  if (isMinimized) {
    return (
      <div 
        ref={panelRef}
        className="fixed bg-primary text-primary-foreground rounded-full shadow-2xl z-50 cursor-pointer flex items-center justify-center"
        style={{
          left: position.x,
          top: position.y,
          width: size.width,
          height: size.height
        }}
        onClick={toggleMinimize}
      >
        <Icon name="Settings" size={24} />
      </div>
    );
  }

  return (
    <div 
      ref={panelRef}
      className="fixed bg-surface border border-border rounded-lg shadow-2xl z-50 flex flex-col overflow-hidden"
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height
      }}
    >
      {/* Header with Drag Handle */}
      <div 
        ref={dragHandleRef}
        onMouseDown={handleDragStart}
        className="p-3 border-b border-border flex-shrink-0 cursor-move bg-muted/30 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 ${selectedNode?.color} rounded-md flex items-center justify-center flex-shrink-0`}>
            <Icon name={selectedNode?.icon} size={16} color="white" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold text-foreground truncate">
              {selectedNode?.name}
            </h2>
            <p className="text-xs text-muted-foreground truncate">
              {selectedNode?.data?.endpoint}
            </p>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={toggleMinimize}
              className="w-6 h-6 rounded hover:bg-background transition-colors flex items-center justify-center"
              title="Minimize Panel"
            >
              <Icon name="Minimize2" size={14} className="text-muted-foreground" />
            </button>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Icon name="Move" size={12} />
              <span className="text-xs">Drag</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-5 gap-1 bg-muted rounded-lg p-1 mt-3">
          {tabs?.map(tab => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex flex-col items-center justify-center px-1 py-2 text-xs font-medium rounded-md transition-smooth ${
                activeTab === tab?.id
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title={tab?.name}
            >
              <Icon name={tab?.icon} size={14} />
              <span className="mt-1 text-xs truncate">{tab?.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
        {/* General Tab */}
        {activeTab === 'general' && renderGeneralTab()}
        
        {/* Parameters Tab */}
        {activeTab === 'parameters' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Parameters</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddParam(true)}
              >
                <Icon name="Plus" size={14} />
                Add Parameter
              </Button>
            </div>

            {/* Parameter List */}
            <div className="space-y-3">
              {(selectedNode?.data?.parameters || []).map((param, index) => (
                <div key={`param_${index}`} className="p-3 bg-muted/50 rounded-lg border">
                  {editingParam === index ? (
                    <div className="space-y-3">
                      <Input
                        label="Name"
                        value={param.name}
                        onChange={(e) => {
                          const updatedParam = { ...param, name: e.target.value };
                          handleUpdateParameter(index, updatedParam);
                        }}
                        placeholder="parameter_name"
                      />
                      <Select
                        label="Type"
                        options={parameterTypes}
                        value={param.type}
                        onChange={(value) => {
                          const updatedParam = { ...param, type: value };
                          handleUpdateParameter(index, updatedParam);
                        }}
                      />
                      <Select
                        label="Location"
                        options={parameterLocations}
                        value={param.in}
                        onChange={(value) => {
                          const updatedParam = { ...param, in: value };
                          handleUpdateParameter(index, updatedParam);
                        }}
                      />
                      <Input
                        label="Description"
                        value={param.description || ''}
                        onChange={(e) => {
                          const updatedParam = { ...param, description: e.target.value };
                          handleUpdateParameter(index, updatedParam);
                        }}
                        placeholder="Parameter description"
                      />
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={param.required || false}
                          onChange={(e) => {
                            const updatedParam = { ...param, required: e.target.checked };
                            handleUpdateParameter(index, updatedParam);
                          }}
                          className="rounded border-border"
                        />
                        <span className="text-sm text-foreground">Required</span>
                      </label>
                      <div className="flex space-x-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => setEditingParam(null)}
                        >
                          Done
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-foreground">{param.name}</span>
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                            {param.type}
                          </span>
                          <span className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded">
                            {param.in}
                          </span>
                          {param.required && (
                            <span className="text-xs px-2 py-1 bg-warning/10 text-warning rounded">
                              required
                            </span>
                          )}
                        </div>
                        {param.description && (
                          <p className="text-xs text-muted-foreground mt-1">{param.description}</p>
                        )}
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingParam(index)}
                        >
                          <Icon name="Edit" size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteParameter(index)}
                        >
                          <Icon name="Trash2" size={14} />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add Parameter Form */}
            {showAddParam && (
              <div className="p-4 bg-muted/30 rounded-lg border">
                <h4 className="text-sm font-medium text-foreground mb-3">Add New Parameter</h4>
                <div className="space-y-3">
                  <Input
                    label="Name"
                    value={newParam.name}
                    onChange={(e) => setNewParam({ ...newParam, name: e.target.value })}
                    placeholder="parameter_name"
                  />
                  <Select
                    label="Type"
                    options={parameterTypes}
                    value={newParam.type}
                    onChange={(value) => setNewParam({ ...newParam, type: value })}
                  />
                  <Select
                    label="Location"
                    options={parameterLocations}
                    value={newParam.in}
                    onChange={(value) => setNewParam({ ...newParam, in: value })}
                  />
                  <Input
                    label="Description"
                    value={newParam.description}
                    onChange={(e) => setNewParam({ ...newParam, description: e.target.value })}
                    placeholder="Parameter description"
                  />
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newParam.required}
                      onChange={(e) => setNewParam({ ...newParam, required: e.target.checked })}
                      className="rounded border-border"
                    />
                    <span className="text-sm text-foreground">Required</span>
                  </label>
                  <div className="flex space-x-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleAddParameter}
                      disabled={!newParam.name}
                    >
                      Add Parameter
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowAddParam(false);
                        setNewParam({ name: '', type: 'string', required: false, description: '', in: 'query' });
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {(selectedNode?.data?.parameters || []).length === 0 && !showAddParam && (
              <div className="text-center py-8 text-muted-foreground">
                <Icon name="Sliders" size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm mb-3">No parameters defined</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddParam(true)}
                >
                  <Icon name="Plus" size={14} />
                  Add First Parameter
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Schema Tab */}
        {activeTab === 'schema' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Request/Response Schema</h3>
            </div>

            {/* Request Schema */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="ArrowRight" size={14} className="text-blue-500" />
                <span>Request Schema</span>
              </h4>
              
              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="text-xs font-medium text-foreground block mb-2">Content Type</label>
                <Select
                  options={[
                    { value: 'application/json', label: 'JSON' },
                    { value: 'application/xml', label: 'XML' },
                    { value: 'application/x-www-form-urlencoded', label: 'Form Data' },
                    { value: 'multipart/form-data', label: 'Multipart' },
                    { value: 'text/plain', label: 'Plain Text' }
                  ]}
                  value={selectedNode?.data?.requestContentType || 'application/json'}
                  onChange={(value) => handleFieldUpdate('requestContentType', value)}
                />
              </div>

              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="text-xs font-medium text-foreground block mb-2">Request Body Schema (JSON)</label>
                <textarea
                  className="w-full h-32 p-3 text-xs font-mono bg-background border border-border rounded resize-none"
                  value={selectedNode?.data?.requestSchema || JSON.stringify({
                    "type": "object",
                    "properties": {
                      "name": { "type": "string" },
                      "email": { "type": "string", "format": "email" }
                    },
                    "required": ["name", "email"]
                  }, null, 2)}
                  onChange={(e) => handleFieldUpdate('requestSchema', e.target.value)}
                  placeholder="Enter JSON schema..."
                />
              </div>
            </div>

            {/* Response Schema */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="ArrowLeft" size={14} className="text-green-500" />
                <span>Response Schema</span>
              </h4>
              
              {/* Response Status Codes */}
              <div className="grid grid-cols-2 gap-2">
                {['200', '201', '400', '401', '404', '500'].map(code => (
                  <label key={code} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(selectedNode?.data?.responseCodes || ['200']).includes(code)}
                      onChange={(e) => {
                        const currentCodes = selectedNode?.data?.responseCodes || ['200'];
                        const updatedCodes = e.target.checked 
                          ? [...currentCodes, code]
                          : currentCodes.filter(c => c !== code);
                        handleFieldUpdate('responseCodes', updatedCodes);
                      }}
                      className="rounded border-border"
                    />
                    <span className="text-xs text-foreground">{code}</span>
                  </label>
                ))}
              </div>

              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="text-xs font-medium text-foreground block mb-2">Success Response Schema (JSON)</label>
                <textarea
                  className="w-full h-32 p-3 text-xs font-mono bg-background border border-border rounded resize-none"
                  value={selectedNode?.data?.responseSchema || JSON.stringify({
                    "type": "object",
                    "properties": {
                      "success": { "type": "boolean" },
                      "data": { "type": "object" },
                      "timestamp": { "type": "string", "format": "date-time" }
                    }
                  }, null, 2)}
                  onChange={(e) => handleFieldUpdate('responseSchema', e.target.value)}
                  placeholder="Enter JSON schema..."
                />
              </div>

              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="text-xs font-medium text-foreground block mb-2">Error Response Schema (JSON)</label>
                <textarea
                  className="w-full h-24 p-3 text-xs font-mono bg-background border border-border rounded resize-none"
                  value={selectedNode?.data?.errorSchema || JSON.stringify({
                    "type": "object",
                    "properties": {
                      "error": { "type": "string" },
                      "message": { "type": "string" },
                      "code": { "type": "number" }
                    }
                  }, null, 2)}
                  onChange={(e) => handleFieldUpdate('errorSchema', e.target.value)}
                  placeholder="Enter error schema..."
                />
              </div>
            </div>

            {/* Schema Validation */}
            <div className="p-3 bg-muted/30 rounded-lg">
              <h4 className="text-sm font-medium text-foreground mb-2">Schema Validation</h4>
              <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.enableValidation !== false}
                    onChange={(e) => handleFieldUpdate('enableValidation', e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Enable Request Validation</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.strictValidation || false}
                    onChange={(e) => handleFieldUpdate('strictValidation', e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Strict Validation (Reject additional properties)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Security Configuration</h3>
            </div>

            {/* Authentication */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="Lock" size={14} className="text-orange-500" />
                <span>Authentication</span>
              </h4>
              
              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="text-xs font-medium text-foreground block mb-2">Authentication Type</label>
                <Select
                  options={authTypes}
                  value={selectedNode?.data?.authType || 'none'}
                  onChange={(value) => handleFieldUpdate('authType', value)}
                />
              </div>

              {selectedNode?.data?.authType === 'bearer' && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <Input
                    label="Token Format"
                    value={selectedNode?.data?.tokenFormat || 'JWT'}
                    onChange={(e) => handleFieldUpdate('tokenFormat', e.target.value)}
                    placeholder="JWT, Custom, etc."
                  />
                </div>
              )}

              {selectedNode?.data?.authType === 'apikey' && (
                <div className="space-y-3">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <label className="text-xs font-medium text-foreground block mb-2">API Key Location</label>
                    <Select
                      options={[
                        { value: 'header', label: 'Header' },
                        { value: 'query', label: 'Query Parameter' },
                        { value: 'cookie', label: 'Cookie' }
                      ]}
                      value={selectedNode?.data?.apiKeyLocation || 'header'}
                      onChange={(value) => handleFieldUpdate('apiKeyLocation', value)}
                    />
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <Input
                      label="API Key Name"
                      value={selectedNode?.data?.apiKeyName || 'X-API-Key'}
                      onChange={(e) => handleFieldUpdate('apiKeyName', e.target.value)}
                      placeholder="X-API-Key, api_key, etc."
                    />
                  </div>
                </div>
              )}

              {selectedNode?.data?.authType === 'oauth2' && (
                <div className="space-y-3">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <label className="text-xs font-medium text-foreground block mb-2">OAuth 2.0 Flow</label>
                    <Select
                      options={[
                        { value: 'authorization_code', label: 'Authorization Code' },
                        { value: 'client_credentials', label: 'Client Credentials' },
                        { value: 'password', label: 'Resource Owner Password' },
                        { value: 'implicit', label: 'Implicit' }
                      ]}
                      value={selectedNode?.data?.oauth2Flow || 'authorization_code'}
                      onChange={(value) => handleFieldUpdate('oauth2Flow', value)}
                    />
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <Input
                      label="Authorization URL"
                      value={selectedNode?.data?.authorizationUrl || ''}
                      onChange={(e) => handleFieldUpdate('authorizationUrl', e.target.value)}
                      placeholder="https://auth.example.com/oauth/authorize"
                    />
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <Input
                      label="Token URL"
                      value={selectedNode?.data?.tokenUrl || ''}
                      onChange={(e) => handleFieldUpdate('tokenUrl', e.target.value)}
                      placeholder="https://auth.example.com/oauth/token"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Authorization Scopes */}
            {selectedNode?.data?.authType !== 'none' && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                  <Icon name="Shield" size={14} className="text-blue-500" />
                  <span>Authorization Scopes</span>
                </h4>
                
                <div className="grid grid-cols-2 gap-2">
                  {securityScopes.map(scope => (
                    <label key={scope.value} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={(selectedNode?.data?.requiredScopes || []).includes(scope.value)}
                        onChange={(e) => {
                          const currentScopes = selectedNode?.data?.requiredScopes || [];
                          const updatedScopes = e.target.checked 
                            ? [...currentScopes, scope.value]
                            : currentScopes.filter(s => s !== scope.value);
                          handleFieldUpdate('requiredScopes', updatedScopes);
                        }}
                        className="rounded border-border"
                      />
                      <span className="text-sm text-foreground">{scope.label}</span>
                    </label>
                  ))}
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <Input
                    label="Custom Scopes (comma-separated)"
                    value={(selectedNode?.data?.customScopes || []).join(', ')}
                    onChange={(e) => {
                      const scopes = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                      handleFieldUpdate('customScopes', scopes);
                    }}
                    placeholder="custom:read, custom:write"
                  />
                </div>
              </div>
            )}

            {/* Rate Limiting */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="Zap" size={14} className="text-yellow-500" />
                <span>Rate Limiting</span>
              </h4>
              
              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="flex items-center space-x-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.enableRateLimit || false}
                    onChange={(e) => handleFieldUpdate('enableRateLimit', e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Enable Rate Limiting</span>
                </label>
                
                {selectedNode?.data?.enableRateLimit && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Requests per Minute"
                        type="number"
                        value={selectedNode?.data?.rateLimit || 100}
                        onChange={(e) => handleFieldUpdate('rateLimit', parseInt(e.target.value) || 100)}
                        placeholder="100"
                      />
                      <Input
                        label="Burst Limit"
                        type="number"
                        value={selectedNode?.data?.burstLimit || 10}
                        onChange={(e) => handleFieldUpdate('burstLimit', parseInt(e.target.value) || 10)}
                        placeholder="10"
                      />
                    </div>
                    
                    <Select
                      label="Rate Limit Strategy"
                      options={[
                        { value: 'fixed-window', label: 'Fixed Window' },
                        { value: 'sliding-window', label: 'Sliding Window' },
                        { value: 'token-bucket', label: 'Token Bucket' }
                      ]}
                      value={selectedNode?.data?.rateLimitStrategy || 'fixed-window'}
                      onChange={(value) => handleFieldUpdate('rateLimitStrategy', value)}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* CORS Configuration */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="Globe" size={14} className="text-purple-500" />
                <span>CORS Configuration</span>
              </h4>
              
              <div className="p-3 bg-muted/50 rounded-lg">
                <label className="flex items-center space-x-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.enableCors !== false}
                    onChange={(e) => handleFieldUpdate('enableCors', e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Enable CORS</span>
                </label>
                
                {selectedNode?.data?.enableCors !== false && (
                  <div className="space-y-3">
                    <Input
                      label="Allowed Origins (comma-separated)"
                      value={(selectedNode?.data?.allowedOrigins || ['*']).join(', ')}
                      onChange={(e) => {
                        const origins = e.target.value.split(',').map(o => o.trim()).filter(o => o);
                        handleFieldUpdate('allowedOrigins', origins);
                      }}
                      placeholder="https://example.com, https://app.example.com"
                    />
                    
                    <Input
                      label="Allowed Methods (comma-separated)"
                      value={(selectedNode?.data?.allowedMethods || ['GET', 'POST', 'PUT', 'DELETE']).join(', ')}
                      onChange={(e) => {
                        const methods = e.target.value.split(',').map(m => m.trim().toUpperCase()).filter(m => m);
                        handleFieldUpdate('allowedMethods', methods);
                      }}
                      placeholder="GET, POST, PUT, DELETE"
                    />
                    
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedNode?.data?.allowCredentials || false}
                        onChange={(e) => handleFieldUpdate('allowCredentials', e.target.checked)}
                        className="rounded border-border"
                      />
                      <span className="text-sm text-foreground">Allow Credentials</span>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Security Headers */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground flex items-center space-x-2">
                <Icon name="FileText" size={14} className="text-red-500" />
                <span>Security Headers</span>
              </h4>
              
              <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                {[
                  { key: 'enableHSTS', label: 'HSTS (HTTP Strict Transport Security)' },
                  { key: 'enableCSP', label: 'Content Security Policy' },
                  { key: 'enableXSSProtection', label: 'X-XSS-Protection' },
                  { key: 'enableFrameOptions', label: 'X-Frame-Options' },
                  { key: 'enableContentTypeNoSniff', label: 'X-Content-Type-Options' }
                ].map(header => (
                  <label key={header.key} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedNode?.data?.[header.key] || false}
                      onChange={(e) => handleFieldUpdate(header.key, e.target.checked)}
                      className="rounded border-border"
                    />
                    <span className="text-sm text-foreground">{header.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Code Tab */}
        {activeTab === 'code' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Generated Code</h3>
              <div className="flex space-x-2">
                <Select
                  options={[
                    { value: 'express', label: 'Express.js' },
                    { value: 'fastapi', label: 'FastAPI (Python)' },
                    { value: 'spring', label: 'Spring Boot (Java)' },
                    { value: 'aspnet', label: 'ASP.NET Core (C#)' },
                    { value: 'client', label: 'Client SDK' }
                  ]}
                  value={selectedNode?.data?.codeLanguage || 'express'}
                  onChange={(value) => {
                    handleFieldUpdate('codeLanguage', value);
                    setCodePreview(generateCodeForLanguage(value));
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(codePreview);
                  }}
                >
                  <Icon name="Copy" size={14} />
                  Copy
                </Button>
              </div>
            </div>

            {/* Code Preview */}
            <div className="bg-muted/50 rounded-lg border overflow-hidden">
              <div className="px-3 py-2 bg-muted border-b border-border flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  {selectedNode?.data?.codeLanguage === 'express' ? 'server.js' :
                   selectedNode?.data?.codeLanguage === 'fastapi' ? 'main.py' :
                   selectedNode?.data?.codeLanguage === 'spring' ? 'Controller.java' :
                   selectedNode?.data?.codeLanguage === 'aspnet' ? 'Controller.cs' :
                   'client.js'}
                </span>
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <Icon name="Code" size={12} />
                  <span>{codePreview.split('\n').length} lines</span>
                </div>
              </div>
              <div className="p-0">
                <pre className="text-xs font-mono p-4 bg-background max-h-96 overflow-auto whitespace-pre-wrap">
                  <code className="text-foreground">{codePreview}</code>
                </pre>
              </div>
            </div>

            {/* Code Options */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground">Code Generation Options</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.includeValidation !== false}
                    onChange={(e) => {
                      handleFieldUpdate('includeValidation', e.target.checked);
                      setCodePreview(generateCode());
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Include Validation</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.includeAuth || false}
                    onChange={(e) => {
                      handleFieldUpdate('includeAuth', e.target.checked);
                      setCodePreview(generateCode());
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Include Auth</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.includeLogging || false}
                    onChange={(e) => {
                      handleFieldUpdate('includeLogging', e.target.checked);
                      setCodePreview(generateCode());
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Include Logging</span>
                </label>
                
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode?.data?.includeSwagger || false}
                    onChange={(e) => {
                      handleFieldUpdate('includeSwagger', e.target.checked);
                      setCodePreview(generateCode());
                    }}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground">Include Swagger</span>
                </label>
              </div>
            </div>

            {/* Client Examples */}
            {selectedNode?.data?.codeLanguage === 'client' && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-foreground">Client Examples</h4>
                
                <div className="grid grid-cols-1 gap-3">
                  {/* cURL Example */}
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-foreground">cURL</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const curlExample = generateCurlExample();
                          navigator.clipboard.writeText(curlExample);
                        }}
                      >
                        <Icon name="Copy" size={12} />
                      </Button>
                    </div>
                    <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto">
                      <code>{generateCurlExample()}</code>
                    </pre>
                  </div>
                  
                  {/* JavaScript Fetch Example */}
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-foreground">JavaScript (Fetch)</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const jsExample = generateJavaScriptExample();
                          navigator.clipboard.writeText(jsExample);
                        }}
                      >
                        <Icon name="Copy" size={12} />
                      </Button>
                    </div>
                    <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto">
                      <code>{generateJavaScriptExample()}</code>
                    </pre>
                  </div>
                  
                  {/* Python Requests Example */}
                  <div className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-foreground">Python (Requests)</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const pythonExample = generatePythonExample();
                          navigator.clipboard.writeText(pythonExample);
                        }}
                      >
                        <Icon name="Copy" size={12} />
                      </Button>
                    </div>
                    <pre className="text-xs font-mono bg-background p-2 rounded overflow-x-auto">
                      <code>{generatePythonExample()}</code>
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Testing Options */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-foreground">Testing & Documentation</h4>
              
              <div className="grid grid-cols-1 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Generate test endpoint
                    alert('Test endpoint functionality coming soon!');
                  }}
                >
                  <Icon name="Play" size={14} />
                  Test Endpoint
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Generate OpenAPI spec
                    const openApiSpec = generateOpenApiSpec();
                    navigator.clipboard.writeText(JSON.stringify(openApiSpec, null, 2));
                  }}
                >
                  <Icon name="FileText" size={14} />
                  Copy OpenAPI Spec
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer Actions */}
      <div className="p-3 border-t border-border flex-shrink-0">
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => onNodeDelete && onNodeDelete(selectedNode?.id)}
          >
            <Icon name="Trash2" size={14} />
            Delete
          </Button>
          <Button 
            variant="default" 
            size="sm" 
            className="flex-1"
            onClick={() => {
              console.log('Saving node changes:', selectedNode);
            }}
          >
            <Icon name="Save" size={14} />
            Save
          </Button>
        </div>
      </div>
      
      {/* Resize Handle */}
      <div 
        ref={resizeHandleRef}
        onMouseDown={handleResizeStart}
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nw-resize bg-muted/50 hover:bg-muted transition-colors"
        style={{
          clipPath: 'polygon(100% 0, 0 100%, 100% 100%)'
        }}
      >
        <div className="absolute bottom-1 right-1">
          <Icon name="Maximize2" size={8} className="text-muted-foreground" />
        </div>
      </div>
    </div>
  );
};

export default InspectorPanel;