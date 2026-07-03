import React, { useCallback, useState } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';

export default function CustomNode({ id, data }: { id: string; data: any }) {
  const { updateNodeData } = useReactFlow();
  const isMultiple = data.messageType === 'buttons';
  
  // Color code depending on node type
  const headerColor = data.headerColor || (isMultiple ? 'bg-neon-purple' : 'bg-neon-blue');
  const icon = data.icon || '💬';
  const title = data.title || 'Mensaje Base';

  const [showSettings, setShowSettings] = useState(false);

  const onResponseChange = useCallback((evt: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNodeData(id, { response: evt.target.value });
  }, [id, updateNodeData]);

  const addOption = useCallback(() => {
    const newButtons = [...(data.buttons || []), `Opción ${(data.buttons?.length || 0) + 1}`];
    updateNodeData(id, { buttons: newButtons });
  }, [data.buttons, id, updateNodeData]);

  const removeOption = useCallback((idx: number) => {
    const newButtons = [...(data.buttons || [])];
    newButtons.splice(idx, 1);
    updateNodeData(id, { buttons: newButtons });
  }, [data.buttons, id, updateNodeData]);

  const toggleVariable = useCallback(() => {
    if (data.saveVariable !== undefined) {
       updateNodeData(id, { saveVariable: undefined });
    } else {
       updateNodeData(id, { saveVariable: '' });
    }
  }, [data.saveVariable, id, updateNodeData]);

  const onButtonChange = useCallback((idx: number, evt: React.ChangeEvent<HTMLInputElement>) => {
    const newButtons = [...(data.buttons || [])];
    newButtons[idx] = evt.target.value;
    updateNodeData(id, { buttons: newButtons });
  }, [data.buttons, id, updateNodeData]);

  const onVariableChange = useCallback((evt: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(id, { saveVariable: evt.target.value });
  }, [id, updateNodeData]);

  return (
    <div className="bg-midnight-800 rounded-lg shadow-[0_4px_30px_rgba(0,0,0,0.5)] border border-white/10 w-[300px] overflow-hidden group hover:border-white/20 transition-all">
      {/* Target handle (Input from left) */}
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-neon-cyan border-none" />
      
      {/* Header */}
      <div className={`${headerColor} px-4 py-2 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
            <span className="text-white text-lg">{icon}</span>
            <h3 className="text-white font-bold text-sm tracking-wide uppercase">{title}</h3>
        </div>
        <button 
           className="text-white/60 hover:text-white transition-colors"
           onClick={() => setShowSettings(!showSettings)}
           title="Configuración"
        >
           ⚙️
        </button>
      </div>
      
      {/* Body */}
      <div className="p-4 bg-midnight-900/50">
         <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider">Mensaje (Editable):</p>
         <textarea 
            className="nodrag text-sm text-white bg-transparent border-l-[3px] border-l-neon-cyan/50 pl-3 mb-4 w-full outline-none resize-none focus:border-l-neon-purple focus:bg-white/5 transition-colors h-24"
            value={data.response || ''}
            onChange={onResponseChange}
            placeholder="Escribe tu respuesta aquí..."
         />

         {/* Settings Panel */}
         {showSettings && (
             <div className="mb-4 p-3 bg-black/40 rounded-lg border border-white/10 space-y-3">
                <h4 className="text-xs text-gray-300 font-bold uppercase tracking-wider mb-2 border-b border-white/10 pb-1">Configuración</h4>
                
                {isMultiple && (
                    <button 
                       className="w-full py-1.5 bg-neon-purple/20 text-neon-purple text-xs font-bold rounded border border-neon-purple/30 hover:bg-neon-purple/40 transition-colors"
                       onClick={addOption}
                    >
                       + Agregar Opción
                    </button>
                )}
                
                <button 
                   className="w-full py-1.5 bg-neon-cyan/20 text-neon-cyan text-xs font-bold rounded border border-neon-cyan/30 hover:bg-neon-cyan/40 transition-colors"
                   onClick={toggleVariable}
                >
                   {data.saveVariable !== undefined ? '🚫 Quitar Variable' : '💾 Agregar Variable'}
                </button>
             </div>
         )}

         {isMultiple && data.buttons && (
            <div className="space-y-2 mt-4">
               {data.buttons.map((btn: string, idx: number) => (
                  <div key={idx} className="flex pl-1 pr-3 py-1 border border-white/10 rounded-md bg-white/5 text-xs text-gray-200 items-center justify-between hover:bg-white/10 transition-colors">
                     <span className="text-gray-500 font-bold w-4">{idx + 1}</span>
                     <input 
                        type="text"
                        className="nodrag bg-transparent outline-none flex-1 mx-2 text-white min-w-0"
                        value={btn}
                        onChange={(e) => onButtonChange(idx, e)}
                        placeholder={`Botón ${idx + 1}`}
                     />
                     <div className="flex items-center gap-1">
                        <button 
                           className="text-white/20 hover:text-red-500 transition-colors"
                           onClick={() => removeOption(idx)}
                           title="Eliminar Opción"
                        >
                           ✖
                        </button>
                     <Handle 
                        type="source" 
                        position={Position.Right} 
                        id={`btn-${idx}`} 
                        className="w-3 h-3 bg-neon-purple border-none !relative !transform-none !right-auto !top-auto shadow-[0_0_10px_rgba(176,38,255,0.8)]"
                     />
                     </div>
                  </div>
               ))}
            </div>
         )}
         
         {data.saveVariable !== undefined && (
            <div className="mt-4 p-2 bg-neon-cyan/10 border border-neon-cyan/20 rounded-md">
               <p className="text-[10px] text-neon-cyan font-bold uppercase flex items-center gap-2">
                  💾 Guardar en: 
                  <input 
                     type="text"
                     className="nodrag bg-black/40 px-2 py-1 rounded outline-none border border-white/10 focus:border-neon-cyan flex-1 font-normal text-white"
                     value={data.saveVariable}
                     onChange={onVariableChange}
                     placeholder="nombre_variable"
                  />
               </p>
            </div>
         )}
      </div>

      {/* Main output handle (Source to right) */}
      {!isMultiple && (
         <div className="px-4 py-2 bg-midnight-800 border-t border-white/5 flex justify-end">
             <div className="bg-neon-blue/20 text-neon-blue border border-neon-blue/50 rounded px-2 py-0.5 text-[10px] font-bold uppercase w-max relative">
                 Flujo Siguiente
                 <Handle type="source" position={Position.Right} id="default" className="!w-3 !h-3 !bg-neon-blue !border-none !-right-2 shadow-[0_0_10px_rgba(22,82,240,0.8)]" />
             </div>
         </div>
      )}
    </div>
  );
}
