import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';

const ComponentLibrary = ({ onDragStart, isCollapsed = false, onToggleCollapse }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(['http']); // Track which categories are expanded

  const componentCategories = [
    {
      id: 'http',
      name: 'HTTP Methods',
      icon: 'Globe',
      components: [
        {
          id: 'get',
          name: 'GET',
          description: 'Retrieve data from server',
          color: 'bg-green-500',
          icon: 'Download'
        },
        {
          id: 'post',
          name: 'POST',
          description: 'Create new resource',
          color: 'bg-blue-500',
          icon: 'Plus'
        },
        {
          id: 'put',
          name: 'PUT',
          description: 'Update entire resource',
          color: 'bg-orange-500',
          icon: 'Edit'
        },
        {
          id: 'patch',
          name: 'PATCH',
          description: 'Partial resource update',
          color: 'bg-yellow-500',
          icon: 'Edit2'
        },
        {
          id: 'delete',
          name: 'DELETE',
          description: 'Remove resource',
          color: 'bg-red-500',
          icon: 'Trash2'
        }
      ]
    },
    {
      id: 'graphql',
      name: 'GraphQL',
      icon: 'Braces',
      components: [
        {
          id: 'query',
          name: 'Query',
          description: 'GraphQL query operation',
          color: 'bg-purple-500',
          icon: 'Search'
        },
        {
          id: 'mutation',
          name: 'Mutation',
          description: 'GraphQL mutation operation',
          color: 'bg-pink-500',
          icon: 'Edit3'
        },
        {
          id: 'subscription',
          name: 'Subscription',
          description: 'GraphQL subscription operation',
          color: 'bg-indigo-500',
          icon: 'Radio'
        },
        {
          id: 'resolver',
          name: 'Resolver',
          description: 'GraphQL field resolver',
          color: 'bg-cyan-500',
          icon: 'Function'
        },
        {
          id: 'schema',
          name: 'Schema',
          description: 'GraphQL schema definition',
          color: 'bg-teal-500',
          icon: 'FileText'
        }
      ]
    },
    {
      id: 'microservices',
      name: 'Microservices',
      icon: 'Server',
      components: [
        {
          id: 'service',
          name: 'Service',
          description: 'Microservice instance',
          color: 'bg-blue-600',
          icon: 'Server'
        },
        {
          id: 'gateway',
          name: 'API Gateway',
          description: 'Service gateway/router',
          color: 'bg-green-600',
          icon: 'Gateway'
        },
        {
          id: 'loadbalancer',
          name: 'Load Balancer',
          description: 'Traffic distribution',
          color: 'bg-orange-600',
          icon: 'Scale'
        },
        {
          id: 'messagequeue',
          name: 'Message Queue',
          description: 'Async communication',
          color: 'bg-red-600',
          icon: 'MessageSquare'
        },
        {
          id: 'circuitbreaker',
          name: 'Circuit Breaker',
          description: 'Fault tolerance pattern',
          color: 'bg-yellow-600',
          icon: 'Shield'
        }
      ]
    },
    {
      id: 'database',
      name: 'Database',
      icon: 'Database',
      components: [
        {
          id: 'table',
          name: 'Database Table',
          description: 'Database table schema',
          color: 'bg-gray-600',
          icon: 'Table'
        },
        {
          id: 'view',
          name: 'Database View',
          description: 'Database view definition',
          color: 'bg-slate-600',
          icon: 'Eye'
        },
        {
          id: 'storedprocedure',
          name: 'Stored Procedure',
          description: 'Database stored procedure',
          color: 'bg-zinc-600',
          icon: 'Code'
        },
        {
          id: 'trigger',
          name: 'Database Trigger',
          description: 'Database trigger',
          color: 'bg-neutral-600',
          icon: 'Zap'
        }
      ]
    },
    {
      id: 'auth',
      name: 'Authentication',
      icon: 'Shield',
      components: [
        {
          id: 'jwt',
          name: 'JWT Validation',
          description: 'JSON Web Token authentication',
          color: 'bg-purple-500',
          icon: 'Key'
        },
        {
          id: 'oauth',
          name: 'OAuth 2.0',
          description: 'OAuth 2.0 authorization',
          color: 'bg-indigo-500',
          icon: 'Lock'
        },
        {
          id: 'apikey',
          name: 'API Key',
          description: 'API key validation',
          color: 'bg-pink-500',
          icon: 'Hash'
        }
      ]
    },
    {
      id: 'middleware',
      name: 'Middleware',
      icon: 'Layers',
      components: [
        {
          id: 'ratelimit',
          name: 'Rate Limiting',
          description: 'Control request frequency',
          color: 'bg-cyan-500',
          icon: 'Timer'
        },
        {
          id: 'logging',
          name: 'Logging',
          description: 'Request/response logging',
          color: 'bg-gray-500',
          icon: 'FileText'
        },
        {
          id: 'validation',
          name: 'Validation',
          description: 'Input data validation',
          color: 'bg-emerald-500',
          icon: 'CheckCircle'
        },
        {
          id: 'cors',
          name: 'CORS',
          description: 'Cross-origin resource sharing',
          color: 'bg-teal-500',
          icon: 'Globe2'
        },
        {
          id: 'caching',
          name: 'Caching',
          description: 'Response caching layer',
          color: 'bg-amber-500',
          icon: 'Database'
        }
      ]
    },
    {
      id: 'response',
      name: 'Response',
      icon: 'Send',
      components: [
        {
          id: 'json',
          name: 'JSON Response',
          description: 'Structured JSON data',
          color: 'bg-blue-600',
          icon: 'Braces'
        },
        {
          id: 'file',
          name: 'File Download',
          description: 'File download response',
          color: 'bg-green-600',
          icon: 'Download'
        },
        {
          id: 'stream',
          name: 'Streaming',
          description: 'Real-time data streaming',
          color: 'bg-purple-600',
          icon: 'Radio'
        }
      ]
    },
    {
      id: 'integration',
      name: 'Integration',
      icon: 'Zap',
      components: [
        {
          id: 'webhook',
          name: 'Webhook',
          description: 'HTTP callback trigger',
          color: 'bg-orange-600',
          icon: 'Webhook'
        },
        {
          id: 'external',
          name: 'External API',
          description: 'Third-party API connector',
          color: 'bg-red-600',
          icon: 'ExternalLink'
        }
      ]
    },
    {
      id: 'ai-agents',
      name: 'AI Agents',
      icon: 'Brain',
      components: [
        {
          id: 'openai-gpt',
          name: 'OpenAI GPT',
          description: 'GPT-3.5/GPT-4 integration',
          color: 'bg-emerald-500',
          icon: 'MessageSquare',
          aiType: 'llm',
          provider: 'openai'
        },
        {
          id: 'anthropic-claude',
          name: 'Anthropic Claude',
          description: 'Claude AI integration',
          color: 'bg-orange-500',
          icon: 'Bot',
          aiType: 'llm',
          provider: 'anthropic'
        },
        {
          id: 'google-gemini',
          name: 'Google Gemini',
          description: 'Gemini AI integration',
          color: 'bg-blue-500',
          icon: 'Sparkles',
          aiType: 'llm',
          provider: 'google'
        },
        {
          id: 'azure-openai',
          name: 'Azure OpenAI',
          description: 'Azure OpenAI Service',
          color: 'bg-cyan-500',
          icon: 'Cloud',
          aiType: 'llm',
          provider: 'azure'
        },
        {
          id: 'huggingface',
          name: 'HuggingFace',
          description: 'HuggingFace models',
          color: 'bg-yellow-500',
          icon: 'Smile',
          aiType: 'llm',
          provider: 'huggingface'
        },
        {
          id: 'ai-agent',
          name: 'AI Agent',
          description: 'Custom AI agent with tools',
          color: 'bg-purple-500',
          icon: 'Bot',
          aiType: 'agent'
        },
        {
          id: 'ai-embeddings',
          name: 'AI Embeddings',
          description: 'Vector embeddings generation',
          color: 'bg-indigo-500',
          icon: 'Binary',
          aiType: 'embeddings'
        },
        {
          id: 'ai-vision',
          name: 'AI Vision',
          description: 'Image analysis and recognition',
          color: 'bg-pink-500',
          icon: 'Eye',
          aiType: 'vision'
        },
        {
          id: 'ai-speech',
          name: 'AI Speech',
          description: 'Speech-to-text & text-to-speech',
          color: 'bg-rose-500',
          icon: 'Mic',
          aiType: 'speech'
        }
      ]
    },
    {
      id: 'third-party',
      name: '3rd Party APIs',
      icon: 'Plug',
      components: [
        {
          id: 'stripe',
          name: 'Stripe',
          description: 'Payment processing',
          color: 'bg-purple-600',
          icon: 'CreditCard',
          category: 'payment'
        },
        {
          id: 'paypal',
          name: 'PayPal',
          description: 'PayPal payments',
          color: 'bg-blue-600',
          icon: 'DollarSign',
          category: 'payment'
        },
        {
          id: 'twilio',
          name: 'Twilio',
          description: 'SMS and voice services',
          color: 'bg-red-600',
          icon: 'Phone',
          category: 'communication'
        },
        {
          id: 'sendgrid',
          name: 'SendGrid',
          description: 'Email delivery service',
          color: 'bg-blue-500',
          icon: 'Mail',
          category: 'communication'
        },
        {
          id: 'mailchimp',
          name: 'Mailchimp',
          description: 'Email marketing',
          color: 'bg-yellow-500',
          icon: 'Mail',
          category: 'marketing'
        },
        {
          id: 'slack',
          name: 'Slack',
          description: 'Team messaging integration',
          color: 'bg-purple-500',
          icon: 'MessageCircle',
          category: 'communication'
        },
        {
          id: 'discord',
          name: 'Discord',
          description: 'Discord bot integration',
          color: 'bg-indigo-600',
          icon: 'MessageSquare',
          category: 'communication'
        },
        {
          id: 'aws-s3',
          name: 'AWS S3',
          description: 'Cloud storage',
          color: 'bg-orange-600',
          icon: 'HardDrive',
          category: 'storage'
        },
        {
          id: 'google-drive',
          name: 'Google Drive',
          description: 'Google Drive integration',
          color: 'bg-green-600',
          icon: 'FolderOpen',
          category: 'storage'
        },
        {
          id: 'dropbox',
          name: 'Dropbox',
          description: 'File storage and sharing',
          color: 'bg-blue-600',
          icon: 'Folder',
          category: 'storage'
        },
        {
          id: 'github',
          name: 'GitHub',
          description: 'GitHub API integration',
          color: 'bg-gray-800',
          icon: 'Github',
          category: 'developer'
        },
        {
          id: 'gitlab',
          name: 'GitLab',
          description: 'GitLab API integration',
          color: 'bg-orange-500',
          icon: 'GitBranch',
          category: 'developer'
        },
        {
          id: 'firebase',
          name: 'Firebase',
          description: 'Firebase services',
          color: 'bg-yellow-600',
          icon: 'Flame',
          category: 'backend'
        },
        {
          id: 'supabase',
          name: 'Supabase',
          description: 'Supabase backend',
          color: 'bg-green-500',
          icon: 'Database',
          category: 'backend'
        },
        {
          id: 'shopify',
          name: 'Shopify',
          description: 'E-commerce platform',
          color: 'bg-green-600',
          icon: 'ShoppingCart',
          category: 'ecommerce'
        },
        {
          id: 'woocommerce',
          name: 'WooCommerce',
          description: 'WordPress e-commerce',
          color: 'bg-purple-600',
          icon: 'ShoppingBag',
          category: 'ecommerce'
        },
        {
          id: 'google-analytics',
          name: 'Google Analytics',
          description: 'Web analytics',
          color: 'bg-orange-500',
          icon: 'BarChart',
          category: 'analytics'
        },
        {
          id: 'mixpanel',
          name: 'Mixpanel',
          description: 'Product analytics',
          color: 'bg-purple-600',
          icon: 'TrendingUp',
          category: 'analytics'
        },
        {
          id: 'notion',
          name: 'Notion',
          description: 'Notion API integration',
          color: 'bg-gray-700',
          icon: 'FileText',
          category: 'productivity'
        },
        {
          id: 'airtable',
          name: 'Airtable',
          description: 'Airtable database',
          color: 'bg-yellow-500',
          icon: 'Table',
          category: 'productivity'
        },
        {
          id: 'twitter',
          name: 'Twitter/X',
          description: 'Twitter API integration',
          color: 'bg-sky-500',
          icon: 'Twitter',
          category: 'social'
        },
        {
          id: 'linkedin',
          name: 'LinkedIn',
          description: 'LinkedIn API integration',
          color: 'bg-blue-700',
          icon: 'Linkedin',
          category: 'social'
        },
        {
          id: 'facebook',
          name: 'Facebook',
          description: 'Facebook Graph API',
          color: 'bg-blue-600',
          icon: 'Facebook',
          category: 'social'
        },
        {
          id: 'instagram',
          name: 'Instagram',
          description: 'Instagram API',
          color: 'bg-pink-600',
          icon: 'Instagram',
          category: 'social'
        }
      ]
    }
  ];

  const filteredCategories = componentCategories?.map(category => ({
    ...category,
    components: category?.components?.filter(component =>
      component?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
      component?.description?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    )
  }))?.filter(category => category?.components?.length > 0);

  const handleDragStart = (e, component) => {
    e?.dataTransfer?.setData('application/json', JSON.stringify(component));
    if (onDragStart) {
      onDragStart(component);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  if (isCollapsed) {
    return (
      <div 
        className="w-16 bg-surface border-r border-border h-full flex flex-col items-center py-4 space-y-4"
        style={{ position: 'relative', zIndex: 900 }}
      >
        <button
          onClick={onToggleCollapse}
          className="w-10 h-10 rounded-lg flex items-center justify-center transition-smooth bg-primary text-primary-foreground hover:bg-primary/80"
          title="Expand Component Library"
        >
          <Icon name="ChevronRight" size={18} />
        </button>
        <div className="w-6 h-px bg-border" />
        {componentCategories?.slice(0, 6)?.map(category => (
          <button
            key={category?.id}
            onClick={() => {
              onToggleCollapse();
              setExpandedCategories([category?.id]);
            }}
            className="w-10 h-10 rounded-lg flex items-center justify-center transition-smooth bg-muted text-muted-foreground hover:bg-muted/80"
            title={category?.name}
          >
            <Icon name={category?.icon} size={16} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div 
      className="w-64 bg-surface border-r border-border h-full flex flex-col"
      style={{ position: 'relative', zIndex: 900 }}
    >
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-foreground">Components</h2>
          <button
            onClick={onToggleCollapse}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-smooth hover:bg-muted"
            title="Collapse Component Library"
          >
            <Icon name="ChevronLeft" size={16} className="text-muted-foreground" />
          </button>
        </div>
        <Input
          type="search"
          placeholder="Search components..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e?.target?.value)}
          className="w-full"
        />
      </div>

      {/* Component List with Collapsible Categories */}
      <div className="flex-1 overflow-y-scroll p-3 scroll-smooth" style={{ 
        scrollBehavior: 'smooth',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgb(203 213 225) transparent',
        maxHeight: 'calc(100vh - 150px)',
        overflowY: 'scroll'
      }}>
        {filteredCategories?.map(category => {
          const isExpanded = expandedCategories.includes(category?.id);
          
          return (
            <div key={category?.id} className="mb-2">
              {/* Category Header - Collapsible */}
              <button
                onClick={() => toggleCategory(category?.id)}
                className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-smooth group"
              >
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={category?.icon} 
                    size={16} 
                    className="text-primary" 
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {category?.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({category?.components?.length})
                  </span>
                </div>
                <Icon 
                  name={isExpanded ? "ChevronDown" : "ChevronRight"} 
                  size={16} 
                  className="text-muted-foreground group-hover:text-foreground transition-smooth" 
                />
              </button>

              {/* Category Components - Collapsible */}
              {isExpanded && (
                <div className="mt-2 space-y-2 pl-2">
                  {category?.components?.map(component => (
                    <div
                      key={component?.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, component)}
                      className="group p-2 bg-card border border-border rounded-lg cursor-move hover:shadow-elevation-1 hover:border-primary/50 transition-smooth"
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`w-7 h-7 ${component?.color} rounded-md flex items-center justify-center flex-shrink-0`}>
                          <Icon name={component?.icon} size={14} color="white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs font-medium text-foreground group-hover:text-primary transition-smooth truncate">
                            {component?.name}
                          </h3>
                          <p className="text-xs text-muted-foreground truncate">
                            {component?.description}
                          </p>
                        </div>
                        <Icon 
                          name="GripVertical" 
                          size={12} 
                          className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-smooth flex-shrink-0" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filteredCategories?.length === 0 && (
          <div className="text-center py-8">
            <Icon name="Search" size={32} className="text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No components found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search terms</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComponentLibrary;