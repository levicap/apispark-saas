import React, { useState, useRef, useCallback, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const WorkflowCanvas = ({ onNodeSelect, selectedNode, onNodesChange, nodes = [] }) => {
  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [draggedNode, setDraggedNode] = useState(null);
  const [connections, setConnections] = useState([]);
  const [connectionMode, setConnectionMode] = useState(false);
  const [selectedConnectionPoint, setSelectedConnectionPoint] = useState(null);
  const canvasRef = useRef(null);
  const [draggingNodeId, setDraggingNodeId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isNodeDragging, setIsNodeDragging] = useState(false);
  const [draggedDistance, setDraggedDistance] = useState(0);
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [tempConnection, setTempConnection] = useState(null);
  const [hoveredConnection, setHoveredConnection] = useState(null);
  const [isDoubleClick, setIsDoubleClick] = useState(false);
  const dragTimeoutRef = useRef(null);

  // Load connections from nodes
  useEffect(() => {
    const allConnections = [];
    nodes.forEach(node => {
      if (node.connections) {
        node.connections.forEach(conn => {
          allConnections.push({
            id: `${node.id}_${conn.targetId}`,
            sourceId: node.id,
            targetId: conn.targetId,
            type: conn.type || 'default'
          });
        });
      }
    });
    setConnections(allConnections);
  }, [nodes]);

  const handleDrop = useCallback((e) => {
    e?.preventDefault();
    const rect = canvasRef?.current?.getBoundingClientRect();
    const x = (e?.clientX - rect?.left - pan?.x) / (zoom / 100);
    const y = (e?.clientY - rect?.top - pan?.y) / (zoom / 100);

    try {
      const componentData = JSON.parse(e?.dataTransfer?.getData('application/json'));
      const newNode = {
        id: `node_${Date.now()}`,
        type: componentData?.id,
        name: componentData?.name,
        color: componentData?.color,
        icon: componentData?.icon,
        position: { x, y },
        data: {
          method: componentData?.name,
          endpoint: componentData?.id === 'get' ? '/api/users' : 
                   componentData?.id === 'post' ? '/api/users' :
                   componentData?.id === 'put' ? '/api/users/:id' :
                   componentData?.id === 'patch' ? '/api/users/:id' :
                   componentData?.id === 'delete' ? '/api/users/:id' :
                   componentData?.id === 'query' ? 'query { users }' :
                   componentData?.id === 'mutation' ? 'mutation { createUser }' :
                   componentData?.id === 'subscription' ? 'subscription { userUpdates }' :
                   componentData?.id === 'service' ? '/api/service' :
                   componentData?.id === 'gateway' ? '/api/gateway' :
                   componentData?.id === 'loadbalancer' ? '/api/loadbalancer' :
                   componentData?.id === 'table' ? '/api/table' :
                   componentData?.id === 'view' ? '/api/view' :
                   componentData?.id === 'storedprocedure' ? '/api/storedprocedure' :
                   '/api/endpoint',
          description: componentData?.description,
          parameters: [],
          responses: {},
          // Add specific data for different node types
          graphqlType: componentData?.id === 'query' || componentData?.id === 'mutation' || componentData?.id === 'subscription' ? componentData?.id : null,
          microserviceType: componentData?.id === 'service' || componentData?.id === 'gateway' || componentData?.id === 'loadbalancer' ? componentData?.id : null,
          databaseType: componentData?.id === 'table' || componentData?.id === 'view' || componentData?.id === 'storedprocedure' ? componentData?.id : null
        },
        connections: []
      };

      const updatedNodes = [...nodes, newNode];
      if (onNodesChange) {
        onNodesChange(updatedNodes);
      }
    } catch (error) {
      console.error('Error parsing dropped data:', error);
    }
  }, [nodes, onNodesChange, pan, zoom]);

  const handleDragOver = useCallback((e) => {
    e?.preventDefault();
  }, []);

  const handleMouseDown = (e) => {
    if (e?.target === canvasRef?.current) {
      setIsDragging(true);
      setDragStart({ x: e?.clientX - pan?.x, y: e?.clientY - pan?.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({
        x: e?.clientX - dragStart?.x,
        y: e?.clientY - dragStart?.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setZoom(prev => Math.max(prev - 25, 25));
  };

  const handleResetView = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setZoom(100);
    setPan({ x: 0, y: 0 });
  };

  const [dragStartPos, setDragStartPos] = useState(null);

  const handleNodeClick = (node) => {
    // Select node and open inspector panel with settings
    if (onNodeSelect) {
      onNodeSelect(node);
    }
  };
  
  // Connection handlers
  const startConnection = (e, node) => {
    e.stopPropagation();
    e.preventDefault();
    setConnectingFrom(node);
  };

  const completeConnection = (e, targetNode) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (connectingFrom && connectingFrom.id !== targetNode.id) {
      const connectionId = `${connectingFrom.id}_${targetNode.id}`;
      
      // Check if connection already exists
      const alreadyExists = connections.some(conn => conn.id === connectionId);
      
      if (!alreadyExists) {
        const newConnection = {
          id: connectionId,
          sourceId: connectingFrom.id,
          targetId: targetNode.id,
          type: 'default'
        };
        
        setConnections(prev => [...prev, newConnection]);
        
        // Update nodes with connection data
        if (onNodesChange) {
          onNodesChange(nodes.map(node => {
            if (node.id === connectingFrom.id) {
              const existingConnections = node.connections || [];
              const connectionExists = existingConnections.some(conn => conn.targetId === targetNode.id);
              
              return {
                ...node,
                connections: connectionExists 
                  ? existingConnections 
                  : [...existingConnections, { targetId: targetNode.id, type: 'default' }]
              };
            }
            return node;
          }));
        }
      }
    }
    
    setConnectingFrom(null);
    setTempConnection(null);
  };

  const deleteConnection = (e, connectionId) => {
    e.stopPropagation();
    e.preventDefault();
    
    setConnections(prev => prev.filter(conn => conn.id !== connectionId));
    
    // Update nodes
    if (onNodesChange) {
      const [sourceId, targetId] = connectionId.split('_');
      onNodesChange(nodes.map(node => {
        if (node.id === sourceId) {
          return {
            ...node,
            connections: (node.connections || []).filter(conn => conn.targetId !== targetId)
          };
        }
        return node;
      }));
    }
    
    setHoveredConnection(null);
  };
  
  const startNodeDrag = (e, node) => {
    e.stopPropagation();
    
    // Only start dragging if it's a left mouse button click and not on a connection point
    if (e.button !== 0 || e.target.classList.contains('connection-point')) return;
    
    // Don't start drag if double-click was detected
    if (isDoubleClick) {
      setIsDoubleClick(false);
      return;
    }
    
    // Store initial mouse position to detect click vs drag
    setDragStartPos({ x: e.clientX, y: e.clientY });
    
    // Delay drag start slightly to allow double-click to fire
    dragTimeoutRef.current = setTimeout(() => {
      setDraggingNodeId(node.id);
    
    // Calculate offset considering canvas position
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - canvasRect.left;
    const mouseY = e.clientY - canvasRect.top;
    
    // Convert to canvas coordinates considering pan and zoom
    const canvasX = (mouseX - pan.x) / (zoom / 100);
    const canvasY = (mouseY - pan.y) / (zoom / 100);
    
    setDragOffset({
      x: canvasX - node.position.x,
      y: canvasY - node.position.y
    });
    
      console.log("Starting node drag", node.id, {
        mouse: { x: mouseX, y: mouseY },
        canvas: { x: canvasX, y: canvasY },
        nodePos: node.position,
        offset: { x: canvasX - node.position.x, y: canvasY - node.position.y }
      });
    }, 200); // 200ms delay to allow double-click
  };
  
  const handleNodeDoubleClick = (e, node) => {
    e.stopPropagation();
    e.preventDefault();
    
    // Clear drag timeout if exists
    if (dragTimeoutRef.current) {
      clearTimeout(dragTimeoutRef.current);
      dragTimeoutRef.current = null;
    }
    
    // Set flag to prevent drag
    setIsDoubleClick(true);
    
    // Open inspector
    if (onNodeSelect) {
      onNodeSelect(node);
    }
  };
  
  const handleDocumentMouseMove = useCallback((e) => {
    if (!draggingNodeId && !canvasRef.current) return;
    
    // Handle connection dragging
    if (connectingFrom && !draggingNodeId) {
      const rect = canvasRef.current?.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      setTempConnection({
        x: (mouseX - pan.x) / (zoom / 100),
        y: (mouseY - pan.y) / (zoom / 100)
      });
      return;
    }
    
    if (!draggingNodeId) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate position considering canvas position
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - canvasRect.left;
    const mouseY = e.clientY - canvasRect.top;
    
    // Convert to canvas coordinates considering pan and zoom
    const canvasX = (mouseX - pan.x) / (zoom / 100);
    const canvasY = (mouseY - pan.y) / (zoom / 100);
    
    const updatedNodes = nodes.map(node => {
      if (node.id === draggingNodeId) {
        return {
          ...node,
          position: {
            x: Math.max(0, canvasX - dragOffset.x), // Prevent negative positions
            y: Math.max(0, canvasY - dragOffset.y)
          }
        };
      }
      return node;
    });
    
    if (onNodesChange) {
      onNodesChange(updatedNodes);
    }
  }, [draggingNodeId, connectingFrom, dragOffset, nodes, onNodesChange, pan, zoom]);
  
  const handleDocumentMouseUp = useCallback((e) => {
    // Cancel connection if mouse up outside node
    if (connectingFrom) {
      setConnectingFrom(null);
      setTempConnection(null);
    }
    
    if (draggingNodeId) {
      console.log("Ending drag for node:", draggingNodeId);
      
      // Check if this was a click (minimal movement) or a drag
      if (dragStartPos) {
        const distanceMoved = Math.sqrt(
          Math.pow(e.clientX - dragStartPos.x, 2) + 
          Math.pow(e.clientY - dragStartPos.y, 2)
        );
        
        // If movement was less than 5 pixels, treat it as a click
        if (distanceMoved < 5) {
          const clickedNode = nodes.find(n => n.id === draggingNodeId);
          if (clickedNode) {
            handleNodeClick(clickedNode);
          }
        }
      }
      
      setDraggingNodeId(null);
      setDraggedNode(null);
      setDragStartPos(null);
      
      // Remove event listeners
      document.removeEventListener('mousemove', handleDocumentMouseMove);
      document.removeEventListener('mouseup', handleDocumentMouseUp);
    }
  }, [draggingNodeId, connectingFrom, dragStartPos, nodes, handleDocumentMouseMove]);
  

  // Add/remove document event listeners when dragging starts/stops
  useEffect(() => {
    if (draggingNodeId || connectingFrom) {
      document.addEventListener('mousemove', handleDocumentMouseMove);
      document.addEventListener('mouseup', handleDocumentMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleDocumentMouseMove);
        document.removeEventListener('mouseup', handleDocumentMouseUp);
      };
    }
  }, [draggingNodeId, connectingFrom, handleDocumentMouseMove, handleDocumentMouseUp]);

  const handleDeleteNode = (nodeId) => {
    // Remove the node
    const updatedNodes = nodes.filter(n => n.id !== nodeId);
    
    // Remove any connections involving this node
    const updatedConnections = connections.filter(conn => 
      conn.sourceId !== nodeId && conn.targetId !== nodeId
    );
    setConnections(updatedConnections);
    
    // Update remaining nodes to remove references to deleted node
    const cleanedNodes = updatedNodes.map(node => ({
      ...node,
      connections: (node.connections || []).filter(conn => conn.targetId !== nodeId)
    }));
    
    if (onNodesChange) {
      onNodesChange(cleanedNodes);
    }
    
    // Clear selection if deleted node was selected
    if (selectedNode?.id === nodeId) {
      onNodeSelect(null);
    }
  };
  
  // Toggle connection mode
  const toggleConnectionMode = () => {
    setConnectionMode(!connectionMode);
    setSelectedConnectionPoint(null);
  };
  
  const handleDeleteConnection = (connectionId) => {
    // Find the connection to delete
    const connectionToDelete = connections.find(conn => conn.id === connectionId);
    
    // Remove connection from connections state
    const updatedConnections = connections.filter(conn => conn.id !== connectionId);
    setConnections(updatedConnections);
    
    // Update nodes to remove connection references
    const updatedNodes = nodes.map(node => {
      if (node.id === connectionToDelete?.sourceId) {
        // Remove the connection from the source node
        return {
          ...node,
          connections: (node.connections || []).filter(conn => 
            conn.targetId !== connectionToDelete.targetId
          )
        };
      }
      return node;
    });
    
    if (onNodesChange) {
      onNodesChange(updatedNodes);
    }
  };

  // Simple click-to-connect logic
  const handleConnectionPointClick = (e, nodeId, isOutput) => {
    e.stopPropagation();
    
    if (!connectionMode) {
      // Start connection mode
      setConnectionMode(true);
      setSelectedConnectionPoint({ nodeId, isOutput });
      console.log('Connection mode started from node:', nodeId, 'output:', isOutput);
    } else {
      // Complete connection
      if (selectedConnectionPoint && selectedConnectionPoint.nodeId !== nodeId) {
        const sourceId = selectedConnectionPoint.isOutput ? selectedConnectionPoint.nodeId : nodeId;
        const targetId = selectedConnectionPoint.isOutput ? nodeId : selectedConnectionPoint.nodeId;
        
        // Check if connection already exists
        const existingConnection = connections.find(conn => 
          (conn.sourceId === sourceId && conn.targetId === targetId) ||
          (conn.sourceId === targetId && conn.targetId === sourceId)
        );
        
        if (!existingConnection) {
          // Create new connection
          const newConnection = {
            id: `conn_${sourceId}_${targetId}_${Date.now()}`,
            sourceId,
            targetId,
            type: 'default'
          };
          
          setConnections(prev => [...prev, newConnection]);
          
          // Update nodes with connections
          const updatedNodes = nodes.map(node => {
            if (node.id === sourceId) {
              return {
                ...node,
                connections: [...(node.connections || []), { targetId, type: 'default' }]
              };
            }
            return node;
          });
          
          if (onNodesChange) {
            onNodesChange(updatedNodes);
          }
          
          console.log('Connection created:', newConnection);
        } else {
          console.log('Connection already exists');
        }
      }
      
      // Reset connection mode
      setConnectionMode(false);
      setSelectedConnectionPoint(null);
    }
  };

  const getNodePosition = (nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? node.position : { x: 0, y: 0 };
  };

  // N8N-style simple connection drawing
  const drawConnection = (ctx, start, end, type = 'default') => {
    const startPos = getNodePosition(start.sourceId);
    const endPos = getNodePosition(start.targetId);
    
    const startX = startPos.x + 100; // Output connection point (100px node width)
    const startY = startPos.y + 35; // Center of 70px height node
    const endX = endPos.x; // Input connection point
    const endY = endPos.y + 35; // Center of 70px height node

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    // Simple n8n-style curved line
    const distance = Math.abs(endX - startX);
    const curvature = Math.min(distance * 0.5, 150);
    
    const controlPoint1X = startX + curvature;
    const controlPoint1Y = startY;
    const controlPoint2X = endX - curvature;
    const controlPoint2Y = endY;
    
    ctx.bezierCurveTo(controlPoint1X, controlPoint1Y, controlPoint2X, controlPoint2Y, endX, endY);
    
    ctx.strokeStyle = '#999999'; // N8N gray
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  return (
    <div className="flex-1 relative bg-background overflow-hidden">
      {/* Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-full relative cursor-grab active:cursor-grabbing"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          backgroundImage: showGrid ? `
            radial-gradient(circle, #e2e8f0 1px, transparent 1px)
          ` : 'none',
          backgroundSize: showGrid ? `${20 * (zoom / 100)}px ${20 * (zoom / 100)}px` : 'auto',
          backgroundPosition: `${pan?.x}px ${pan?.y}px`
        }}
      >
        {/* SVG for drawing connections */}
        <svg 
          className="absolute inset-0"
          style={{
            width: '100%',
            height: '100%',
            transform: `translate(${pan?.x}px, ${pan?.y}px) scale(${zoom / 100})`,
            transformOrigin: '0 0',
            zIndex: 1,
            pointerEvents: 'none'
          }}
        >
          {/* Draw existing connections with smooth n8n-style curves */}
          {connections.map(connection => {
            const startPos = getNodePosition(connection.sourceId);
            const endPos = getNodePosition(connection.targetId);
            
            const startX = startPos.x + 100; // Right edge of 100px node
            const startY = startPos.y + 35; // Center of node
            const endX = endPos.x; // Left edge
            const endY = endPos.y + 35; // Center of node
            
            // Enhanced smooth curve calculation
            const distance = Math.abs(endX - startX);
            const curvature = Math.min(distance * 0.5, 200);
            
            const controlPoint1X = startX + curvature;
            const controlPoint1Y = startY;
            const controlPoint2X = endX - curvature;
            const controlPoint2Y = endY;

            return (
              <g key={connection.id}>
                {/* Main connection path - N8N style */}
                <path
                  d={`M ${startX} ${startY} C ${controlPoint1X} ${controlPoint1Y}, ${controlPoint2X} ${controlPoint2Y}, ${endX} ${endY}`}
                  stroke={hoveredConnection === connection.id ? "#1D4ED8" : "#2563EB"}
                  strokeWidth={hoveredConnection === connection.id ? "3" : "2"}
                  fill="none"
                  strokeLinecap="round"
                  className="transition-all duration-200"
                  style={{ pointerEvents: 'none' }}
                />
              </g>
            );
          })}
          
          {/* Temp connection line while dragging */}
          {connectingFrom && tempConnection && (() => {
            const startPos = getNodePosition(connectingFrom.id);
            const startX = startPos.x + 100;
            const startY = startPos.y + 35;
            const endX = tempConnection.x;
            const endY = tempConnection.y;
            
            const distance = Math.abs(endX - startX);
            const curvature = Math.min(distance * 0.5, 200);
            
            return (
              <path
                d={`M ${startX} ${startY} C ${startX + curvature} ${startY}, ${endX - curvature} ${endY}, ${endX} ${endY}`}
                stroke="#2563EB"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="5,5"
                opacity="0.6"
              />
            );
          })()}
        </svg>

        {/* Transform Container */}
        <div
          style={{
            transform: `translate(${pan?.x}px, ${pan?.y}px) scale(${zoom / 100})`,
            transformOrigin: '0 0',
            zIndex: 10
          }}
          className="absolute inset-0"
        >
          {/* N8N-Style Compact Nodes */}
          {nodes?.map((node) => (
            <div
              key={node?.id}
              className="absolute"
              style={{
                left: node?.position?.x,
                top: node?.position?.y - 25, // Offset for name on top
              }}
            >
              {/* Node Name on Top */}
              <div className="text-center w-[100px] mb-1 px-1">
                <span className="text-xs font-medium text-foreground bg-background/80 px-2 py-0.5 rounded">
                  {node?.name || node?.type}
                </span>
              </div>
              
              {/* Node Container */}
              <div
                onMouseDown={e => startNodeDrag(e, node)}
                onDoubleClick={e => handleNodeDoubleClick(e, node)}
                draggable="false"
                className={`group rounded-lg transition-all duration-200 ${
                  selectedNode?.id === node?.id 
                    ? 'shadow-xl ring-2 ring-primary' 
                    : 'shadow-md hover:shadow-lg'
                } ${draggingNodeId === node?.id ? 'cursor-grabbing z-50' : 'cursor-grab'}`}
                style={{
                  width: '100px',
                  background: '#ffffff',
                  border: selectedNode?.id === node?.id ? '2px solid var(--color-primary)' : '2px solid #e5e7eb',
                }}
              >
                {/* Compact Node Content */}
                <div className="p-2 flex flex-col items-center">
                  {/* Icon */}
                  <div 
                    className={`w-12 h-12 ${node?.color} rounded-lg flex items-center justify-center shadow-sm`}
                  >
                    <Icon name={node?.icon} size={20} color="white" />
                  </div>
                  
                  {/* Status Dot */}
                  <div className="mt-2 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-success"></div>
                  </div>
                </div>

              {/* Quick Actions - Only on hover */}
              <div 
                className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNode(node.id);
                  }}
                  className="w-5 h-5 bg-error text-error-foreground rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  title="Delete"
                >
                  <Icon name="X" size={10} />
                </button>
              </div>

              {/* N8N-Style Connection Points - Smaller and cleaner */}
              {/* Output point (right side) */}  
              <div 
                className={`connection-point absolute -right-1.5 top-1/2 transform -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all duration-200 z-50 ${
                  connectingFrom?.id === node.id
                    ? 'bg-primary scale-150 ring-2 ring-primary ring-opacity-50'
                    : 'bg-gray-400 hover:bg-primary hover:scale-125'
                }`}
                style={{ zIndex: 100 }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  startConnection(e, node);
                }}
                onMouseUp={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  completeConnection(e, node);
                }}
                title="Drag to connect to another node"
              />
              
              {/* Input point (left side) */}
              <div 
                className={`connection-point absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all duration-200 z-50 ${
                  connectingFrom && connectingFrom.id !== node.id
                    ? 'bg-success scale-150 ring-2 ring-success ring-opacity-50 animate-pulse'
                    : 'bg-gray-400 hover:bg-success hover:scale-125'
                }`}
                style={{ zIndex: 100 }}
                onMouseUp={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  completeConnection(e, node);
                }}
                onMouseEnter={(e) => {
                  if (connectingFrom && connectingFrom.id !== node.id) {
                    e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = '';
                }}
                title="Connection target"
              />
              </div>
            </div>
          ))}

          {/* Empty State */}
          {nodes?.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="Workflow" size={32} className="text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Start Building Your API
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Drag components from the library to create your API workflow. Connect endpoints, add middleware, and configure responses visually.
                </p>
                <div className="flex items-center justify-center space-x-2 text-xs text-muted-foreground">
                  <Icon name="MousePointer" size={14} />
                  <span>Drag & Drop to get started</span>
                </div>
              </div>
            </div>
          )}
        </div>        
        {/* Delete buttons for connections - rendered as HTML over canvas */}
        {connections.map(connection => {
          const startPos = getNodePosition(connection.sourceId);
          const endPos = getNodePosition(connection.targetId);
          
          const startX = (startPos.x + 100) * (zoom / 100) + pan.x;
          const startY = (startPos.y + 35) * (zoom / 100) + pan.y;
          const endX = endPos.x * (zoom / 100) + pan.x;
          const endY = (endPos.y + 35) * (zoom / 100) + pan.y;
          
          return (
            <button
              key={`delete-${connection.id}`}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                console.log('Deleting connection:', connection.id);
                handleDeleteConnection(connection.id);
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              onMouseUp={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              className="absolute flex items-center justify-center hover:scale-125 transition-transform z-50 cursor-pointer"
              style={{
                left: (startX + endX) / 2 - 6,
                top: (startY + endY) / 2 - 6,
                pointerEvents: 'all',
                width: '12px',
                height: '12px',
                background: 'transparent'
              }}
              title="Delete connection"
            >
              <svg width="12" height="12" viewBox="0 0 12 12">
                <line x1="2" y1="2" x2="10" y2="10" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
                <line x1="10" y1="2" x2="2" y2="10" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          );
        })}      </div>
      
      {/* Enhanced Floating Toolbar - OUTSIDE canvas to avoid event conflicts */}
      <div 
        className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-elevation-3 p-2 flex items-center space-x-1 z-50"
        onMouseDown={(e) => e.stopPropagation()}
        onMouseMove={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleConnectionMode}
          className={`transition-all duration-200 ${connectionMode ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'hover:bg-muted'}`}
          title={connectionMode ? 'Exit connection mode (ESC)' : 'Enter connection mode (C)'}
        >
          <Icon name={connectionMode ? "LinkOff" : "Link"} size={16} />
        </Button>
        
        <div className="w-px h-6 bg-border mx-1"></div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleZoomOut}
          title="Zoom out (-)"
          className="hover:bg-muted"
        >
          <Icon name="Minus" size={16} />
        </Button>
        
        <button
          onClick={handleResetView}
          className="px-3 py-1.5 bg-muted/50 hover:bg-muted rounded-lg min-w-[60px] transition-colors cursor-pointer"
          title="Reset to 100%"
        >
          <span className="text-sm font-semibold text-foreground text-center block">
            {zoom}%
          </span>
        </button>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleZoomIn}
          title="Zoom in (+)"
          className="hover:bg-muted"
        >
          <Icon name="Plus" size={16} />
        </Button>
        
        <div className="w-px h-6 bg-border mx-1"></div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setShowGrid(!showGrid)}
          className={`transition-all duration-200 ${showGrid ? 'bg-muted' : 'hover:bg-muted'}`}
          title="Toggle grid (G)"
        >
          <Icon name="Grid3x3" size={16} />
        </Button>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleResetView}
          title="Reset view (R)"
          className="hover:bg-muted"
        >
          <Icon name="Maximize2" size={16} />
        </Button>

        <div className="w-px h-6 bg-border mx-1"></div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-muted/30">
          {connectionMode ? (
            <>
              <div className="relative">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <div className="absolute inset-0 w-2 h-2 bg-success rounded-full animate-ping"></div>
              </div>
              <span className="text-xs text-foreground font-semibold whitespace-nowrap">
                Click nodes to connect
              </span>
            </>
          ) : (
            <>
              <Icon name="Boxes" size={14} className="text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
                {nodes?.length} {nodes?.length === 1 ? 'node' : 'nodes'}
              </span>
              {connections?.length > 0 && (
                <>
                  <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                  <Icon name="GitBranch" size={14} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-medium">
                    {connections?.length}
                  </span>
                </>
              )}
            </>
          )}
        </div>
      </div>
      {/* Validation Status */}
      <div className="absolute top-4 right-4 bg-card border border-border rounded-lg shadow-elevation-1 p-3">
        <div className="flex items-center space-x-2">
          <Icon name="CheckCircle" size={16} className="text-success" />
          <span className="text-sm font-medium text-foreground">Workflow Valid</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          All endpoints configured correctly
        </p>
      </div>
    </div>
  );
};

export default WorkflowCanvas;