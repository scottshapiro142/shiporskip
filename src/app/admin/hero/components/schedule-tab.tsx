'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  getScheduledConfigurations,
  scheduleHeroConfiguration,
  getHeroConfigurations,
} from '../actions';
import { Calendar, Clock, CheckCircle, XCircle, Calendar as CalendarIcon } from 'lucide-react';

export function ScheduleTab() {
  const [scheduled, setScheduled] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDraft, setSelectedDraft] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [scheduledConfigs, draftConfigs] = await Promise.all([
          getScheduledConfigurations(),
          getHeroConfigurations({ status: 'draft' }),
        ]);
        setScheduled(scheduledConfigs);
        setDrafts(draftConfigs);
      } catch (error) {
        console.error('Failed to load configs:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSchedule = async () => {
    if (!selectedDraft || !scheduledDate || !scheduledTime) {
      setError('Please select a draft and enter a valid date and time.');
      return;
    }

    try {
      setScheduling(true);
      setError(null);

      const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);

      if (scheduledFor < new Date()) {
        setError('Cannot schedule in the past. Choose a future date.');
        return;
      }

      await scheduleHeroConfiguration(selectedDraft, scheduledFor);

      // Refresh lists
      const [scheduledConfigs, draftConfigs] = await Promise.all([
        getScheduledConfigurations(),
        getHeroConfigurations({ status: 'draft' }),
      ]);
      setScheduled(scheduledConfigs);
      setDrafts(draftConfigs);

      // Reset form
      setSelectedDraft(null);
      setScheduledDate('');
      setScheduledTime('');
    } catch (error: any) {
      setError(error.message || 'Failed to schedule configuration');
    } finally {
      setScheduling(false);
    }
  };

  const handleCancelSchedule = async (configId: string) => {
    try {
      // Revert to draft status
      const { updateHeroConfiguration } = await import('../actions');
      await updateHeroConfiguration(configId, {});

      // Refresh lists
      const [scheduledConfigs, draftConfigs] = await Promise.all([
        getScheduledConfigurations(),
        getHeroConfigurations({ status: 'draft' }),
      ]);
      setScheduled(scheduledConfigs);
      setDrafts(draftConfigs);
    } catch (error) {
      console.error('Failed to cancel schedule:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin size-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading schedules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Schedule New Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Schedule a Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <XCircle className="size-4 text-destructive shrink-0" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Draft Selection */}
            <div className="space-y-2">
              <Label>Select Draft to Schedule</Label>
              {drafts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No draft configurations available. Create a draft first.
                </p>
              ) : (
                <div className="space-y-2">
                  {drafts.map((draft) => (
                    <div
                      key={draft.id}
                      className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedDraft === draft.id
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-accent/50'
                      }`}
                      onClick={() => setSelectedDraft(draft.id)}
                    >
                      <div>
                        <p className="font-medium">{draft.name || 'Untitled Draft'}</p>
                        <p className="text-xs text-muted-foreground">
                          Created {new Date(draft.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {selectedDraft === draft.id && (
                        <CheckCircle className="size-5 text-primary" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date and Time Selection */}
            {selectedDraft && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="schedule-date">Date</Label>
                  <Input
                    id="schedule-date"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schedule-time">Time</Label>
                  <Input
                    id="schedule-time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Schedule Button */}
            <Button
              onClick={handleSchedule}
              disabled={!selectedDraft || !scheduledDate || !scheduledTime || scheduling}
              className="w-full"
            >
              {scheduling ? (
                <>
                  <div className="animate-spin size-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                  Scheduling...
                </>
              ) : (
                <>
                  <CalendarIcon className="size-4 mr-2" />
                  Schedule Configuration
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Scheduled Configurations */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Configurations</CardTitle>
        </CardHeader>
        <CardContent>
          {scheduled.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="size-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No scheduled configurations</p>
              <p className="text-xs text-muted-foreground mt-1">
                Scheduled configurations will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scheduled.map((config) => {
                const scheduledDate = new Date(config.scheduledFor);
                const isPastDue = scheduledDate < new Date();

                return (
                  <div
                    key={config.id}
                    className={`flex items-center justify-between p-4 border rounded-lg ${
                      isPastDue ? 'bg-destructive/5 border-destructive/20' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`size-10 rounded-lg flex items-center justify-center ${
                        isPastDue ? 'bg-destructive/10' : 'bg-primary/10'
                      }`}>
                        <Clock className={`size-5 ${isPastDue ? 'text-destructive' : 'text-primary'}`} />
                      </div>
                      <div>
                        <p className="font-medium">{config.name || 'Untitled Configuration'}</p>
                        <p className="text-sm text-muted-foreground">
                          {scheduledDate.toLocaleString()}
                        </p>
                        {isPastDue && (
                          <p className="text-xs text-destructive mt-1">
                            Past due - will publish on next cron run
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={isPastDue ? 'destructive' : 'secondary'}>
                        {isPastDue ? 'Pending' : 'Scheduled'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancelSchedule(config.id)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Setup Required</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p className="mb-3">
            Scheduled configurations require a cron job to auto-publish. Add this to your
            Vercel cron configuration:
          </p>
          <pre className="p-3 bg-muted rounded text-xs overflow-x-auto">
            {`- cron: "0 * * * *"
  path: "/api/cron/hero-publish"`}
          </pre>
          <p className="mt-3 text-xs">
            This will run every hour and publish any configurations scheduled for that time or earlier.
          </p>
          <p className="mt-2 text-xs font-medium">
            Don't forget to set the CRON_SECRET environment variable!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}