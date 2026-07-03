"use client";

import React, { useState, useCallback, DragEvent, useRef, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomNode from '@/components/flow-builder/CustomNode';

import { saveFlow, getFlow } from '@/app/actions/flows';

const nodeTypes = {
  customTask: CustomNode,
};

let idCounterGlobal = 10;
const getId = () => `${idCounterGlobal++}`;

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'customTask',
    position: { x: 250, y: 150 },
    data: { 
        title: 'Mensaje de Bienvenida', 
        icon: '👋',
        headerColor: 'bg-neon-purple',
        response: '¡Hola! Bienvenido al asistente inteligente de nuestra empresa 🇬🇹. ¿En qué te ayudo?',
        messageType: 'buttons',
        buttons: ['Ventas', 'Soporte', 'Ubicación'],
        saveVariable: ''
    },
  }
];

const initialEdges: Edge[] = [];

// Sidebar Component for Draggable Node Types
const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string, title: string, messageType: string, icon: string, headerColor: string) => {
    const appData = JSON.stringify({ nodeType, title, messageType, icon, headerColor });
    event.dataTransfer.setData('application/reactflow', appData);
    event.dataTransfer.setData('application/json', appData);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 bg-midnight-800 border-r border-white/10 p-3 flex flex-col gap-2 overflow-y-auto z-20 shadow-2xl">
      <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider px-2 sticky top-0 bg-midnight-800 pt-2 pb-1 z-10">Herramientas</h3>
      
      {[
        { title: 'Mensaje de bienvenida', type: 'text', icon: '👋', color: 'bg-neon-purple' },
        { title: 'Opción multiple', type: 'buttons', icon: '🗂️', color: 'bg-neon-purple' },
        { title: 'Guardar información', type: 'save', icon: '📥', color: 'bg-teal-500' },
        { title: 'Formulario celular', type: 'save', icon: '📱', color: 'bg-teal-500' },
        { title: 'Multimedia', type: 'media', icon: '🖼️', color: 'bg-pink-500' },
        { title: 'Opciones dinámicas', type: 'buttons', icon: '🔄', color: 'bg-neon-purple' },
        { title: 'Consumo de Apis', type: 'api', icon: '🌐', color: 'bg-gray-600' },
        { title: 'Condicional', type: 'condition', icon: '⚖️', color: 'bg-yellow-500' },
        { title: 'Grupos de trabajo', type: 'text', icon: '👥', color: 'bg-blue-600' },
        { title: 'Pregunta lógica', type: 'condition', icon: '❓', color: 'bg-yellow-500' },
        { title: 'Mensaje simple', type: 'text', icon: '💬', color: 'bg-neon-blue' },
        { title: 'Palabras no permitidas', type: 'filter', icon: '🚫', color: 'bg-red-600' },
        { title: 'Tiempo de inactividad', type: 'timer', icon: '⏳', color: 'bg-orange-500' },
        { title: 'Cierre automático', type: 'action', icon: '🏁', color: 'bg-red-500' },
        { title: 'Intentos fallidos', type: 'condition', icon: '⚠️', color: 'bg-yellow-600' },
        { title: 'Plantillas', type: 'template', icon: '📄', color: 'bg-indigo-500' },
        { title: 'Finalizar conversación', type: 'action', icon: '✅', color: 'bg-green-600' },
        { title: 'Flows', type: 'action', icon: '🛤️', color: 'bg-neon-cyan' }
      ].map((item, index) => (
        <div 
          key={index}
          className="flex items-center gap-3 p-2.5 bg-white/5 hover:bg-white/10 rounded-lg cursor-grab border border-white/10 transition-colors"
          onDragStart={(event) => onDragStart(event, 'customTask', item.title, item.type, item.icon, item.color)}
          draggable={true}
        >
           <span className="text-lg w-6 text-center">{item.icon}</span>
           <span className="text-xs text-gray-200 font-medium tracking-wide">{item.title}</span>
        </div>
      ))}
    </aside>
  );
};

const FlowCanvas = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { screenToFlowPosition } = useReactFlow();

  // Load from Database
  useEffect(() => {
    async function load() {
      const flow = await getFlow();
      if (flow && flow.nodes) {
        try {
          const { nodes: savedNodes, edges: savedEdges, idCounter } = JSON.parse(flow.nodes);
          if (savedNodes) setNodes(savedNodes);
          if (savedEdges) setEdges(savedEdges);
          if (idCounter) idCounterGlobal = idCounter;
        } catch (err) {
          console.error('Error loading flow:', err);
        }
      }
      setIsLoaded(true);
    }
    load();
  }, [setNodes, setEdges]);

  const onSave = useCallback(async () => {
    setIsSaving(true);
    const flowData = JSON.stringify({ nodes, edges, idCounter: idCounterGlobal });
    const result = await saveFlow(flowData);
    if (result.success) {
      alert('Flujo guardado exitosamente en el servidor.');
    }
    setIsSaving(false);
  }, [nodes, edges]);

  const onDelete = useCallback(() => {
    if (window.confirm('¿Estás seguro de que deseas borrar todo el flujo?')) {
      setNodes(initialNodes);
      setEdges(initialEdges);
      idCounterGlobal = 10;
    }
  }, [setNodes, setEdges]);

  const onPublish = useCallback(async () => {
    await onSave();
    alert('Flujo publicado y activado para el chatbot.');
  }, [onSave]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, type: 'smoothstep', animated: true, style: { stroke: '#00f3ff', strokeWidth: 2 } }, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const appDataString = event.dataTransfer.getData('application/reactflow') || event.dataTransfer.getData('application/json');

      if (!appDataString || !reactFlowBounds) return;

      const appData = JSON.parse(appDataString);
      
      // Validar si estamos soltando algo erróneo
      if (typeof appData.nodeType === 'undefined' || !appData.nodeType) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: getId(),
        type: appData.nodeType,
        position,
        data: { 
            title: appData.title,
            icon: appData.icon,
            headerColor: appData.headerColor,
            messageType: appData.messageType,
            response: '',
            buttons: appData.messageType === 'buttons' ? ['Opción 1'] : undefined,
            saveVariable: appData.title === 'Guardar info' ? 'variable_nueva' : undefined
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes],
  );

  return (
    <div className="h-[80vh] w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex bg-midnight-900 relative">
      <Sidebar />
      <div className="flex-1 relative" ref={reactFlowWrapper}>
        <div className="absolute top-4 right-4 z-10 flex gap-3">
           <button 
             onClick={onSave}
             className="group relative bg-midnight-800 text-neon-cyan border border-neon-cyan/50 w-11 h-11 flex items-center justify-center rounded-lg text-xl hover:bg-neon-cyan/10 transition-all shadow-lg"
           >
               💾
               <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm border border-neon-cyan/30 text-neon-cyan text-[10px] uppercase font-bold tracking-wider px-2 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                   Guardar
               </span>
           </button>
           <button 
             onClick={onDelete}
             className="group relative bg-midnight-800 text-red-500 border border-red-500/50 w-11 h-11 flex items-center justify-center rounded-lg text-xl hover:bg-red-500/10 transition-all shadow-lg"
           >
               🗑️
               <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm border border-red-500/30 text-red-500 text-[10px] uppercase font-bold tracking-wider px-2 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                   Borrar
               </span>
           </button>
           <button 
             onClick={onPublish}
             className="group relative bg-gradient-neon text-white w-11 h-11 flex items-center justify-center rounded-lg text-xl hover:shadow-[0_0_20px_rgba(176,38,255,0.6)] transition-all shadow-lg"
           >
               🚀
               <span className="absolute top-full mt-2 right-0 bg-black/80 backdrop-blur-sm border border-neon-purple border-opacity-50 text-white text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                   Publicar
               </span>
           </button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          nodesDraggable={true}
          elementsSelectable={true}
          fitView
          className="xyflow-custom"
        >
          <Controls className="bg-midnight-800 border-white/10 fill-white" />
          <MiniMap 
              nodeColor={(node) => {
                 if (node.data.messageType === 'buttons') return '#b026ff';
                 return '#00f3ff';
              }}
              maskColor="rgba(10, 10, 15, 0.7)"
              className="bg-midnight-800 border border-white/10 rounded-lg overflow-hidden"
          />
          <Background variant={BackgroundVariant.Dots} gap={24} size={2} color="#1e1e2d" className="bg-midnight-900" />
        </ReactFlow>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .react-flow__controls-button {
           background-color: rgba(20, 20, 29, 0.9) !important;
           border-bottom: 1px solid rgba(255,255,255,0.05) !important;
           fill: #fff !important;
        }
        .react-flow__controls-button:hover {
           background-color: rgba(30, 30, 45, 1) !important;
        }
      `}} />
    </div>
  );
};

export default function FlowCanvasPage() {
    return (
        <ReactFlowProvider>
            <FlowCanvas />
        </ReactFlowProvider>
    );
}
