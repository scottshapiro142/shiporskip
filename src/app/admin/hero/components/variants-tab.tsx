'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  updateVariantDistribution,
  forceVariant,
  getHeroConfiguration,
} from '../actions';
import { Save, Loader2, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';

interface HeroVariant {
  id: string;
  variantType: string;
  trafficPercentage: number;
}

interface VariantsTabProps {
  configId: string;
  variants: HeroVariant[];
  onRefresh: () => void;
}

const HERO_VARIANTS = [
  { type: 'classic', label: 'Classic Hero', description: 'Traditional layout with centered content' },
  { type: 'verdict-first', label: 'Verdict First', description: 'Ship or Skip verdict prominently displayed' },
  { type: 'single-line', label: 'Single Line', description: 'Compact single-line heading' },
  { type: 'centered', label: 'Centered', description: 'Fully centered minimalist design' },
  { type: 'stacked', label: 'Stacked', description: 'Vertical stacking of elements' },
  { type: 'editorial', label: 'Editorial', description: 'Magazine-style editorial layout' },
];

export function VariantsTab({ configId, variants, onRefresh }: VariantsTabProps) {
  const [mode, setMode] = useState<'auto' | 'manual'>('auto');
  const [distribution, setDistribution] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Initialize mode and distribution from variants
  useEffect(() => {
    if (variants.length === 1 && variants[0].variantType === 'auto') {
      setMode('auto');
      setDistribution({});
    } else {
      setMode('manual');
      const dist: Record<string, number> = {};
      variants.forEach((v) => {
        dist[v.variantType] = v.trafficPercentage;
      });
      setDistribution(dist);
    }
  }, [variants]);

  // Calculate total percentage
  const totalPercentage = Object.values(distribution).reduce((sum, val) => sum + val, 0);
  const isValidDistribution = totalPercentage === 100;

  // Handle mode toggle
  const handleModeToggle = async (checked: boolean) => {
    const newMode = checked ? 'manual' : 'auto';
    setMode(newMode);
    setError(null);
    setSuccessMessage(null);

    try {
      setIsSaving(true);

      if (newMode === 'auto') {
        // Switch to auto mode
        await forceVariant(configId, 'auto');
        setDistribution({});
        setSuccessMessage('Switched to auto mode');
      } else {
        // Switch to manual mode with even distribution
        const manualVariants = HERO_VARIANTS.map((v) => ({
          variantType: v.type,
          trafficPercentage: Math.round(100 / HERO_VARIANTS.length),
        }));

        // Adjust for rounding
        const total = manualVariants.reduce((sum, v) => sum + v.trafficPercentage, 0);
        if (total !== 100) {
          manualVariants[0].trafficPercentage += 100 - total;
        }

        await updateVariantDistribution(configId, manualVariants);

        const dist: Record<string, number> = {};
        manualVariants.forEach((v) => {
          dist[v.variantType] = v.trafficPercentage;
        });
        setDistribution(dist);
        setSuccessMessage('Switched to manual mode with even distribution');
      }

      onRefresh();
    } catch (err) {
      console.error('Failed to toggle mode:', err);
      setError(err instanceof Error ? err.message : 'Failed to toggle mode');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle percentage change
  const handlePercentageChange = (variantType: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setDistribution((prev) => ({
      ...prev,
      [variantType]: Math.max(0, Math.min(100, numValue)),
    }));
    setError(null);
    setSuccessMessage(null);
  };

  // Handle force variant
  const handleForceVariant = async (variantType: string) => {
    setError(null);
    setSuccessMessage(null);

    try {
      setIsSaving(true);
      await forceVariant(configId, variantType);

      // Update distribution to show forced variant
      setDistribution({ [variantType]: 100 });
      setMode('manual');
      setSuccessMessage(`Forced ${HERO_VARIANTS.find((v) => v.type === variantType)?.label} variant`);

      onRefresh();
    } catch (err) {
      console.error('Failed to force variant:', err);
      setError(err instanceof Error ? err.message : 'Failed to force variant');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle save distribution
  const handleSaveDistribution = async () => {
    if (!isValidDistribution) {
      setError('Distribution must sum to 100%');
      return;
    }

    setError(null);
    setSuccessMessage(null);

    try {
      setIsSaving(true);

      const variantsArray = Object.entries(distribution)
        .filter(([_, percentage]) => percentage > 0)
        .map(([variantType, trafficPercentage]) => ({
          variantType,
          trafficPercentage,
        }));

      await updateVariantDistribution(configId, variantsArray);
      setSuccessMessage('Variant distribution saved');
      onRefresh();
    } catch (err) {
      console.error('Failed to save distribution:', err);
      setError(err instanceof Error ? err.message : 'Failed to save distribution');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle reset to even distribution
  const handleResetEven = async () => {
    setError(null);
    setSuccessMessage(null);

    try {
      setIsSaving(true);

      const evenVariants = HERO_VARIANTS.map((v) => ({
        variantType: v.type,
        trafficPercentage: Math.round(100 / HERO_VARIANTS.length),
      }));

      // Adjust for rounding
      const total = evenVariants.reduce((sum, v) => sum + v.trafficPercentage, 0);
      if (total !== 100) {
        evenVariants[0].trafficPercentage += 100 - total;
      }

      await updateVariantDistribution(configId, evenVariants);

      const dist: Record<string, number> = {};
      evenVariants.forEach((v) => {
        dist[v.variantType] = v.trafficPercentage;
      });
      setDistribution(dist);
      setSuccessMessage('Reset to even distribution');

      onRefresh();
    } catch (err) {
      console.error('Failed to reset distribution:', err);
      setError(err instanceof Error ? err.message : 'Failed to reset distribution');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <Card>
        <CardHeader>
          <CardTitle>Variants Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="mode-toggle" className="text-base font-medium">
                Distribution Mode
              </Label>
              <p className="text-sm text-muted-foreground">
                {mode === 'auto'
                  ? 'Auto: System automatically rotates through all variants'
                  : 'Manual: Control traffic percentage for each variant'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={mode === 'auto' ? 'default' : 'secondary'}>
                {mode === 'auto' ? 'Auto Mode' : 'Manual Mode'}
              </Badge>
              <Switch
                id="mode-toggle"
                checked={mode === 'manual'}
                onCheckedChange={handleModeToggle}
                disabled={isSaving}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Auto Mode Info */}
      {mode === 'auto' && (
        <Card>
          <CardHeader>
            <CardTitle>Auto Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                When auto mode is enabled, the system automatically rotates through all 6 hero variants
                with equal probability. Each visitor sees a random variant.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {HERO_VARIANTS.map((variant) => (
                  <div
                    key={variant.type}
                    className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="font-medium text-sm mb-1">{variant.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {variant.description}
                    </div>
                    <Badge variant="outline" className="mt-2 text-xs">
                      ~{Math.round(100 / HERO_VARIANTS.length)}%
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manual Mode Controls */}
      {mode === 'manual' && (
        <>
          {/* Distribution Controls */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Traffic Distribution</CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetEven}
                    disabled={isSaving}
                  >
                    <RotateCcw className="size-4 mr-2" />
                    Reset Even
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveDistribution}
                    disabled={!isValidDistribution || isSaving}
                  >
                    {isSaving ? (
                      <Loader2 className="size-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="size-4 mr-2" />
                    )}
                    Save Distribution
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Total Percentage Warning */}
                <div className="flex items-center gap-2 p-3 rounded-lg border">
                  {isValidDistribution ? (
                    <CheckCircle2 className="size-5 text-green-500 shrink-0" />
                  ) : (
                    <AlertCircle className="size-5 text-yellow-500 shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      Total: {totalPercentage}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isValidDistribution
                        ? 'Distribution is valid'
                        : 'Must sum to 100% to save'}
                    </p>
                  </div>
                </div>

                {/* Variant Inputs */}
                <div className="space-y-3">
                  {HERO_VARIANTS.map((variant) => (
                    <div
                      key={variant.type}
                      className="flex items-center gap-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm mb-1">{variant.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {variant.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`${variant.type}-percentage`} className="text-sm">
                            Traffic:
                          </Label>
                          <Input
                            id={`${variant.type}-percentage`}
                            type="number"
                            min={0}
                            max={100}
                            value={distribution[variant.type] || 0}
                            onChange={(e) =>
                              handlePercentageChange(variant.type, e.target.value)
                            }
                            disabled={isSaving}
                            className="w-20 text-center"
                          />
                          <span className="text-sm text-muted-foreground">%</span>
                        </div>
                        <Badge variant={distribution[variant.type] > 0 ? 'default' : 'secondary'}>
                          {distribution[variant.type] || 0}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Force Variant */}
          <Card>
            <CardHeader>
              <CardTitle>Force Single Variant</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Force all visitors to see a specific variant. This overrides the current distribution.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {HERO_VARIANTS.map((variant) => (
                    <Button
                      key={variant.type}
                      variant="outline"
                      onClick={() => handleForceVariant(variant.type)}
                      disabled={isSaving}
                      className="h-auto p-4 flex flex-col items-start gap-2"
                    >
                      <div className="font-medium text-sm">{variant.label}</div>
                      <div className="text-xs text-muted-foreground text-left">
                        {variant.description}
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
          <AlertCircle className="size-4 text-destructive shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
          <CheckCircle2 className="size-4 text-green-500 shrink-0" />
          <p className="text-sm text-green-600 dark:text-green-400">{successMessage}</p>
        </div>
      )}
    </div>
  );
}
