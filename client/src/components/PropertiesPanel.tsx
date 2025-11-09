import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ParameterCard } from "./ParameterCard";
import { SpecificationCard } from "./SpecificationCard";
import { Button } from "@/components/ui/button";
import { Download, RotateCcw, Ruler, Weight, Layers } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PropertiesPanel() {
  const [sweep, setSweep] = useState(35);
  const [span, setSpan] = useState(35);
  const [chord, setChord] = useState(8);
  const [material, setMaterial] = useState("carbon");

  const handleApply = () => {
    console.log("Applying parameters:", { sweep, span, chord, material });
  };

  const handleReset = () => {
    setSweep(35);
    setSpan(35);
    setChord(8);
    setMaterial("carbon");
  };

  return (
    <div className="h-full flex flex-col bg-card border-l">
      <div className="p-4 border-b">
        <h2 className="font-semibold">Properties</h2>
        <p className="text-sm text-muted-foreground">Left Wing Component</p>
      </div>

      <Tabs defaultValue="parameters" className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2">
          <TabsTrigger value="parameters" className="flex-1" data-testid="tab-parameters">
            Parameters
          </TabsTrigger>
          <TabsTrigger value="specifications" className="flex-1" data-testid="tab-specifications">
            Specs
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="parameters" className="p-4 space-y-4 m-0">
            <div className="space-y-1">
              <h3 className="text-sm font-medium mb-3">Geometry</h3>
              <ParameterCard
                label="Sweep Angle"
                value={sweep}
                unit="°"
                min={0}
                max={60}
                step={5}
                onChange={setSweep}
                testId="param-sweep"
              />
              <ParameterCard
                label="Wingspan"
                value={span}
                unit="m"
                min={10}
                max={80}
                step={5}
                onChange={setSpan}
                testId="param-span"
              />
              <ParameterCard
                label="Chord Length"
                value={chord}
                unit="m"
                min={2}
                max={20}
                step={1}
                onChange={setChord}
                testId="param-chord"
              />
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium">Material</h3>
              <Select value={material} onValueChange={setMaterial}>
                <SelectTrigger data-testid="select-material">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="carbon">Carbon Composite</SelectItem>
                  <SelectItem value="aluminum">Aluminum Alloy</SelectItem>
                  <SelectItem value="titanium">Titanium</SelectItem>
                  <SelectItem value="steel">Steel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="specifications" className="p-4 space-y-3 m-0">
            <SpecificationCard
              icon={Ruler}
              label="Total Surface Area"
              value={280}
              unit="m²"
              testId="spec-area"
            />
            <SpecificationCard
              icon={Weight}
              label="Estimated Weight"
              value={1250}
              unit="kg"
              testId="spec-weight"
            />
            <SpecificationCard
              icon={Layers}
              label="Vertices"
              value="2,840"
              testId="spec-vertices"
            />
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <div className="p-4 border-t space-y-2">
        <Button
          className="w-full"
          onClick={handleApply}
          data-testid="button-apply"
        >
          Apply Changes
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={handleReset}
            data-testid="button-reset"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            variant="outline"
            onClick={() => console.log("Export clicked")}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}
