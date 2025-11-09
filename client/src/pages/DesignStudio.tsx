import { useState } from "react";
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel } from "@/components/ui/sidebar";
import { TopNavBar } from "@/components/TopNavBar";
import { Aircraft3DViewer } from "@/components/Aircraft3DViewer";
import { PropertiesPanel } from "@/components/PropertiesPanel";
import { NaturalLanguageInput } from "@/components/NaturalLanguageInput";
import { ComponentLibrary } from "@/components/ComponentLibrary";
import { ViewControls } from "@/components/ViewControls";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { AircraftParameters } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function DesignStudio() {
  const [componentType, setComponentType] = useState<"wing" | "fuselage" | "complete">("wing");
  const [parameters, setParameters] = useState({
    sweep: 35,
    span: 35,
    chord: 8,
    length: 40,
    diameter: 4,
  });
  const { toast } = useToast();

  const handleParametersExtracted = (extractedParams: AircraftParameters, explanation: string) => {
    console.log("Extracted parameters:", extractedParams);
    console.log("Explanation:", explanation);
    
    // Update component type
    if (extractedParams.componentType) {
      setComponentType(extractedParams.componentType as "wing" | "fuselage" | "complete");
    }
    
    // Update parameters
    setParameters({
      sweep: extractedParams.sweep || parameters.sweep,
      span: extractedParams.span || parameters.span,
      chord: extractedParams.chord || parameters.chord,
      length: extractedParams.length || parameters.length,
      diameter: extractedParams.diameter || parameters.diameter,
    });
    
    toast({
      title: "Model Updated",
      description: explanation,
    });
  };

  const sidebarStyle = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>AI Generator</SidebarGroupLabel>
              <SidebarGroupContent className="px-4 py-2">
                <NaturalLanguageInput onParametersExtracted={handleParametersExtracted} />
              </SidebarGroupContent>
            </SidebarGroup>
            
            <SidebarGroup>
              <ScrollArea className="flex-1">
                <ComponentLibrary />
              </ScrollArea>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <TopNavBar />
          
          <main className="flex-1 flex overflow-hidden">
            <div className="flex-1 relative">
              <Aircraft3DViewer
                componentType={componentType}
                parameters={parameters}
              />
              <ViewControls />
            </div>
            
            <div className="w-80 flex-shrink-0">
              <PropertiesPanel />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
