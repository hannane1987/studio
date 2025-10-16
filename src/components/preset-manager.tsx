
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronDown, Save, Trash2, Settings, Loader2, Star } from 'lucide-react';
import type { Preset } from '@/lib/types';
import { WithId } from '@/firebase';
import { OnboardingTooltip } from './onboarding-tooltip';

interface PresetManagerProps {
  presets: WithId<Preset>[] | null;
  onApplyPreset: (preset: Preset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
  isLoading: boolean;
}

export function PresetManager({
  presets,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  isLoading,
}: PresetManagerProps) {
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  const handleSave = () => {
    if (newPresetName.trim()) {
      onSavePreset(newPresetName.trim());
      setNewPresetName('');
      setIsSaveDialogOpen(false);
    }
  };
  
  const defaultPresets = presets?.filter(p => p.id.startsWith('default-'));
  const userPresets = presets?.filter(p => !p.id.startsWith('default-'));

  return (
    <div className="flex gap-2">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
                <span>Apply Preset</span>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64">
            <DropdownMenuLabel>Default Presets</DropdownMenuLabel>
            {defaultPresets && defaultPresets.length > 0 ? (
                defaultPresets.map((preset) => (
                    <DropdownMenuItem key={preset.id} onClick={() => onApplyPreset(preset)}>
                        <Star className="mr-2 h-4 w-4 text-yellow-400" />
                        {preset.name}
                    </DropdownMenuItem>
                ))
            ) : (
                <DropdownMenuItem disabled>None</DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Your Presets</DropdownMenuLabel>
            {userPresets && userPresets.length > 0 ? (
                userPresets.map((preset) => (
                <DropdownMenuItem key={preset.id} onClick={() => onApplyPreset(preset)}>
                    {preset.name}
                </DropdownMenuItem>
                ))
            ) : (
                <DropdownMenuItem disabled>No presets saved</DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setIsManageDialogOpen(true)}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Manage Presets</span>
            </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        <OnboardingTooltip
            tooltipId="save-preset"
            title="Save Your Settings"
            description="Save your current format and quality settings as a preset for quick one-click access later."
            side="bottom"
            align="end"
        >
            <Button type="button" variant="outline" onClick={() => setIsSaveDialogOpen(true)}>
                <Save className="h-4 w-4 mr-2" />
                Save Preset
            </Button>
        </OnboardingTooltip>
        
        {/* Save Preset Dialog */}
        <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
            <DialogContent>
            <DialogHeader>
                <DialogTitle>Save Preset</DialogTitle>
                <DialogDescription>Save your current conversion settings for later use.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
                <Label htmlFor="preset-name">Preset Name</Label>
                <Input
                id="preset-name"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="e.g., Web Thumbnail"
                />
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsSaveDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSave}>Save</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* Manage Presets Dialog */}
        <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
            <DialogContent>
            <DialogHeader>
                <DialogTitle>Manage Your Presets</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-60 overflow-y-auto">
                {userPresets && userPresets.length > 0 ? (
                userPresets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                    <span className="text-sm font-medium">{preset.name}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDeletePreset(preset.id)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                    </div>
                ))
                ) : (
                <p className="text-sm text-muted-foreground text-center py-4">You have no saved presets.</p>
                )}
            </div>
            </DialogContent>
        </Dialog>
    </div>
  );
}
