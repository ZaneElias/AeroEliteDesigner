import { useQuery } from "@tanstack/react-query";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Plane, CircleDot, Zap, Navigation, Save, Loader2, Triangle, Maximize, Box } from "lucide-react";
import type { AircraftDesign } from "@shared/schema";

const components = {
  wings: {
    title: "Wings",
    icon: Plane,
    items: [
      { name: "Straight Wing", params: "Rectangular planform", icon: Box },
      { name: "Swept Wing", params: "35° sweep, tapered", icon: Plane },
      { name: "Delta Wing", params: "Triangular, high speed", icon: Triangle },
      { name: "Variable Sweep", params: "Adjustable geometry", icon: Maximize },
    ],
  },
  fuselage: {
    title: "Fuselage",
    icon: CircleDot,
    items: [
      { name: "Narrow Body", params: "Single aisle", icon: CircleDot },
      { name: "Wide Body", params: "Twin aisle", icon: CircleDot },
      { name: "Blended Body", params: "Lifting body design", icon: CircleDot },
    ],
  },
  engines: {
    title: "Engines",
    icon: Zap,
    items: [
      { name: "Turbofan", params: "High bypass ratio", icon: Zap },
      { name: "Turbojet", params: "Military applications", icon: Zap },
      { name: "Twin Engine", params: "Dual configuration", icon: Zap },
    ],
  },
  tail: {
    title: "Tail Sections",
    icon: Navigation,
    items: [
      { name: "Conventional", params: "T-tail design", icon: Navigation },
      { name: "V-Tail", params: "Combined rudder/elevator", icon: Navigation },
      { name: "Cruciform", params: "Cross configuration", icon: Navigation },
    ],
  },
};

interface ComponentLibraryProps {
  onLoadDesign?: (design: AircraftDesign) => void;
}

export function ComponentLibrary({ onLoadDesign }: ComponentLibraryProps) {
  const { data: savedDesigns, isLoading } = useQuery<AircraftDesign[]>({
    queryKey: ["/api/designs"],
  });

  const designCount = Array.isArray(savedDesigns) ? savedDesigns.length : 0;

  return (
    <div className="p-4 space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-sm">Component Library</h3>
        <Badge variant="secondary" className="text-xs">
          16 Templates
        </Badge>
      </div>

      <Accordion type="single" collapsible defaultValue="saved">
        {/* Saved Designs Section */}
        <AccordionItem value="saved">
          <AccordionTrigger className="text-sm py-2">
            <div className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Saved Designs
              {designCount > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs">
                  {designCount}
                </Badge>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1 pl-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-4 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Loading...
                </div>
              ) : designCount === 0 ? (
                <div className="py-4 text-sm text-muted-foreground text-center">
                  No saved designs yet
                </div>
              ) : (
                savedDesigns?.map((design) => (
                  <Button
                    key={design.id}
                    variant="ghost"
                    className="w-full justify-start text-sm h-auto py-2"
                    onClick={() => onLoadDesign?.(design)}
                    data-testid={`button-design-${design.id}`}
                  >
                    <div className="text-left">
                      <div className="font-medium">{design.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {design.description || `${design.componentType} · ${new Date(design.createdAt).toLocaleDateString()}`}
                      </div>
                    </div>
                  </Button>
                ))
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Template Categories */}
        {Object.entries(components).map(([key, section]) => (
          <AccordionItem key={key} value={key}>
            <AccordionTrigger className="text-sm py-2">
              <div className="flex items-center gap-2">
                <section.icon className="h-4 w-4" />
                {section.title}
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-2 pl-6">
                {section.items.map((item, i) => (
                  <Card
                    key={i}
                    className="p-3 hover-elevate cursor-pointer"
                    onClick={() => console.log(`Selected: ${item.name}`)}
                    data-testid={`button-template-${key}-${i}`}
                  >
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                        <item.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div className="text-xs font-medium leading-tight">{item.name}</div>
                      <div className="text-xs text-muted-foreground leading-tight">
                        {item.params}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
