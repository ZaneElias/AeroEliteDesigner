import { Button } from "@/components/ui/button";
import {
  Camera,
  Grid3x3,
  Maximize2,
  Eye,
  Box,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const viewPresets = [
  { name: "Front", icon: Box },
  { name: "Top", icon: Box },
  { name: "Side", icon: Box },
  { name: "Iso", icon: Box },
];

export function ViewControls() {
  return (
    <Card className="absolute top-4 right-4 p-2 space-y-2">
      <div className="flex gap-1">
        {viewPresets.map((preset) => (
          <Button
            key={preset.name}
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={() => console.log(`${preset.name} view clicked`)}
            data-testid={`button-view-${preset.name.toLowerCase()}`}
          >
            {preset.name}
          </Button>
        ))}
      </div>
      
      <Separator />
      
      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => console.log("Toggle grid")}
          data-testid="button-toggle-grid"
        >
          <Grid3x3 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => console.log("Reset camera")}
          data-testid="button-reset-camera"
        >
          <Camera className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => console.log("Fullscreen")}
          data-testid="button-fullscreen"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
