'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { loyaltyApi, servicesApi } from '@/lib/api';
import { LoyaltyConfig, LoyaltyCampaign, WashService, CreateCampaignPayload } from '@/types';
import Button from '@/components/ui/Button';
import Input, { Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Table from '@/components/ui/Table';
import Toggle from '@/components/ui/Toggle';
import Badge from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

// ─── Tab types ───────────────────────────────────────────────────────────────

type Tab = 'general' | 'tiers' | 'redemption' | 'campaigns';

const tabs: { key: Tab; label: string }[] = [
  { key: 'general', label: 'General & Points' },
  { key: 'tiers', label: 'Tier Thresholds' },
  { key: 'redemption', label: 'Redemption Rules' },
  { key: 'campaigns', label: 'Campaigns' },
];

// ─── Campaign form ───────────────────────────────────────────────────────────

interface CampaignForm {
  name: string;
  multiplier: string;
  startDate: string;
  endDate: string;
  washServiceIds: string[];
  isActive: boolean;
}

const defaultCampaignForm: CampaignForm = {
  name: '',
  multiplier: '2',
  startDate: '',
  endDate: '',
  washServiceIds: [],
  isActive: true,
};

// ─── Main Component ──────────────────────────────────────────────────────────

export default function LoyaltyPage() {
  const { success, error: toastError } = useToast();

  const [config, setConfig] = useState<LoyaltyConfig | null>(null);
  const [washServices, setWashServices] = useState<WashService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('general');

  // General settings form
  const [isEnabled, setIsEnabled] = useState(true);
  const [pointsPerCurrencyUnit, setPointsPerCurrencyUnit] = useState('1');
  const [pointsOverrides, setPointsOverrides] = useState<Record<string, string>>({});

  // Tier form
  const [silverThreshold, setSilverThreshold] = useState('500');
  const [goldThreshold, setGoldThreshold] = useState('1500');
  const [platinumThreshold, setPlatinumThreshold] = useState('5000');

  // Redemption form
  const [pointsPerDiscount, setPointsPerDiscount] = useState('100');
  const [maxRedemptionPct, setMaxRedemptionPct] = useState('50');
  const [minPointsToRedeem, setMinPointsToRedeem] = useState('100');

  // Campaign modal
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<LoyaltyCampaign | null>(null);
  const [campaignForm, setCampaignForm] = useState<CampaignForm>(defaultCampaignForm);

  // ─── Data fetching ───────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [configRes, servicesRes] = await Promise.all([
        loyaltyApi.getConfig(),
        servicesApi.listWash(),
      ]);
      const cfg = configRes.data as LoyaltyConfig;
      setConfig(cfg);
      setWashServices(servicesRes.data as WashService[]);

      // Populate form state
      setIsEnabled(cfg.isEnabled);
      setPointsPerCurrencyUnit(String(cfg.pointsPerCurrencyUnit));
      const overrides: Record<string, string> = {};
      if (cfg.pointsPerWashTypeOverrides) {
        for (const [k, v] of Object.entries(cfg.pointsPerWashTypeOverrides)) {
          overrides[k] = String(v);
        }
      }
      setPointsOverrides(overrides);
      setSilverThreshold(String(cfg.tierThresholds.silver));
      setGoldThreshold(String(cfg.tierThresholds.gold));
      setPlatinumThreshold(String(cfg.tierThresholds.platinum));
      setPointsPerDiscount(String(cfg.redemptionRules.pointsPerCurrencyDiscount));
      setMaxRedemptionPct(String(cfg.redemptionRules.maxRedemptionPercentage));
      setMinPointsToRedeem(String(cfg.redemptionRules.minimumPointsToRedeem));
    } catch {
      toastError('Error', 'Failed to load loyalty configuration');
    } finally {
      setIsLoading(false);
    }
  }, [toastError]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ─── Save handlers ─────────────────────────────────────────────────────

  const saveGeneralSettings = async () => {
    setIsSaving(true);
    try {
      const overrides: Record<string, number> = {};
      for (const [k, v] of Object.entries(pointsOverrides)) {
        if (v.trim() !== '') overrides[k] = parseInt(v, 10);
      }
      await loyaltyApi.updateConfig({
        isEnabled,
        pointsPerCurrencyUnit: parseInt(pointsPerCurrencyUnit, 10),
        pointsPerWashTypeOverrides: overrides,
      });
      success('Saved', 'General settings updated');
      fetchData();
    } catch {
      toastError('Error', 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const saveTierThresholds = async () => {
    setIsSaving(true);
    try {
      await loyaltyApi.updateConfig({
        tierThresholds: {
          silver: parseInt(silverThreshold, 10),
          gold: parseInt(goldThreshold, 10),
          platinum: parseInt(platinumThreshold, 10),
        },
      });
      success('Saved', 'Tier thresholds updated');
      fetchData();
    } catch {
      toastError('Error', 'Failed to save thresholds');
    } finally {
      setIsSaving(false);
    }
  };

  const saveRedemptionRules = async () => {
    setIsSaving(true);
    try {
      await loyaltyApi.updateConfig({
        redemptionRules: {
          pointsPerCurrencyDiscount: parseInt(pointsPerDiscount, 10),
          maxRedemptionPercentage: parseInt(maxRedemptionPct, 10),
          minimumPointsToRedeem: parseInt(minPointsToRedeem, 10),
        },
      });
      success('Saved', 'Redemption rules updated');
      fetchData();
    } catch {
      toastError('Error', 'Failed to save rules');
    } finally {
      setIsSaving(false);
    }
  };

  // ─── Campaign handlers ─────────────────────────────────────────────────

  const openCampaignModal = (campaign?: LoyaltyCampaign) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setCampaignForm({
        name: campaign.name,
        multiplier: String(campaign.multiplier),
        startDate: campaign.startDate.split('T')[0],
        endDate: campaign.endDate.split('T')[0],
        washServiceIds: campaign.washServiceIds || [],
        isActive: campaign.isActive,
      });
    } else {
      setEditingCampaign(null);
      setCampaignForm(defaultCampaignForm);
    }
    setIsCampaignModalOpen(true);
  };

  const saveCampaign = async () => {
    if (!campaignForm.name || !campaignForm.startDate || !campaignForm.endDate) {
      toastError('Validation', 'Name, start date, and end date are required');
      return;
    }
    setIsSaving(true);
    try {
      const payload: CreateCampaignPayload = {
        name: campaignForm.name,
        multiplier: parseFloat(campaignForm.multiplier),
        startDate: new Date(campaignForm.startDate).toISOString(),
        endDate: new Date(campaignForm.endDate).toISOString(),
        washServiceIds: campaignForm.washServiceIds.length > 0 ? campaignForm.washServiceIds : undefined,
        isActive: campaignForm.isActive,
      };
      if (editingCampaign) {
        await loyaltyApi.updateCampaign(editingCampaign.id, payload);
        success('Updated', 'Campaign updated successfully');
      } else {
        await loyaltyApi.addCampaign(payload);
        success('Created', 'Campaign created successfully');
      }
      setIsCampaignModalOpen(false);
      fetchData();
    } catch {
      toastError('Error', 'Failed to save campaign');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCampaign = async (id: string) => {
    setIsSaving(true);
    try {
      await loyaltyApi.deleteCampaign(id);
      success('Deleted', 'Campaign deleted');
      fetchData();
    } catch {
      toastError('Error', 'Failed to delete campaign');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCampaign = async (campaign: LoyaltyCampaign) => {
    try {
      await loyaltyApi.updateCampaign(campaign.id, { isActive: !campaign.isActive });
      fetchData();
    } catch {
      toastError('Error', 'Failed to toggle campaign');
    }
  };

  // ─── Campaign status helper ────────────────────────────────────────────

  const getCampaignStatus = (campaign: LoyaltyCampaign) => {
    const now = new Date();
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);
    if (!campaign.isActive) return { label: 'Inactive', variant: 'inactive' as const };
    if (now < start) return { label: 'Scheduled', variant: 'info' as const };
    if (now > end) return { label: 'Expired', variant: 'warning' as const };
    return { label: 'Active', variant: 'active' as const };
  };

  // ─── Tier badge color helper ───────────────────────────────────────────

  const tierColor = (tier: string) => {
    switch (tier) {
      case 'silver': return 'bg-slate-400/20 text-slate-300 border-slate-400/30';
      case 'gold': return 'bg-amber-400/20 text-amber-300 border-amber-400/30';
      case 'platinum': return 'bg-purple-400/20 text-purple-300 border-purple-400/30';
      default: return 'bg-orange-400/20 text-orange-300 border-orange-400/30';
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Loyalty Program</h1>
          <p className="text-sm text-slate-400 mt-1">Configure points, tiers, redemption rules, and promotional campaigns</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">Program Status</span>
          <Toggle checked={isEnabled} onChange={async (val) => {
            setIsEnabled(val);
            try {
              await loyaltyApi.updateConfig({ isEnabled: val });
              success('Updated', val ? 'Loyalty program enabled' : 'Loyalty program disabled');
            } catch {
              toastError('Error', 'Failed to update status');
              setIsEnabled(!val);
            }
          }} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-slate-900/60 border border-slate-800 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6">
        {/* ─── General & Points ─── */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 mb-4">Points Earning</h2>
              <div className="max-w-md">
                <Input
                  label="Points per currency unit (EGP)"
                  value={pointsPerCurrencyUnit}
                  onChange={(e) => setPointsPerCurrencyUnit(e.target.value)}
                  hint="How many points a customer earns per EGP spent"
                />
              </div>
            </div>

            {washServices.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-300 mb-3">Points Override per Wash Type</h3>
                <p className="text-xs text-slate-500 mb-4">Set a fixed number of points for specific wash types (leave empty to use the default calculation)</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {washServices.map((ws) => (
                    <div key={ws.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                      <span className="text-sm text-slate-300 flex-1 truncate">{ws.name}</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="Auto"
                        value={pointsOverrides[ws.id] ?? ''}
                        onChange={(e) => setPointsOverrides({ ...pointsOverrides, [ws.id]: e.target.value })}
                        className="w-24 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <Button onClick={saveGeneralSettings} isLoading={isSaving}>Save Points Settings</Button>
            </div>
          </div>
        )}

        {/* ─── Tier Thresholds ─── */}
        {activeTab === 'tiers' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 mb-2">Tier Thresholds</h2>
              <p className="text-sm text-slate-400 mb-6">Set the lifetime points needed to reach each tier. Tiers are based on total spending, not current balance.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 space-y-3">
                <div className="flex items-center gap-2">
                  <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border', tierColor('silver'))}>Silver</span>
                </div>
                <Input
                  label="Points threshold"
                  value={silverThreshold}
                  onChange={(e) => setSilverThreshold(e.target.value)}
                  hint="Minimum lifetime points for Silver"
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 space-y-3">
                <div className="flex items-center gap-2">
                  <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border', tierColor('gold'))}>Gold</span>
                </div>
                <Input
                  label="Points threshold"
                  value={goldThreshold}
                  onChange={(e) => setGoldThreshold(e.target.value)}
                  hint="Minimum lifetime points for Gold"
                />
              </div>

              <div className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 space-y-3">
                <div className="flex items-center gap-2">
                  <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border', tierColor('platinum'))}>Platinum</span>
                </div>
                <Input
                  label="Points threshold"
                  value={platinumThreshold}
                  onChange={(e) => setPlatinumThreshold(e.target.value)}
                  hint="Minimum lifetime points for Platinum"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <Button onClick={saveTierThresholds} isLoading={isSaving}>Save Tier Thresholds</Button>
            </div>
          </div>
        )}

        {/* ─── Redemption Rules ─── */}
        {activeTab === 'redemption' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-100 mb-2">Redemption Rules</h2>
              <p className="text-sm text-slate-400 mb-6">Configure how customers can redeem their loyalty points for discounts.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl">
              <Input
                label="Points per EGP discount"
                value={pointsPerDiscount}
                onChange={(e) => setPointsPerDiscount(e.target.value)}
                hint="e.g., 100 = 100 points for 1 EGP off"
              />
              <Input
                label="Max redemption (%)"
                value={maxRedemptionPct}
                onChange={(e) => setMaxRedemptionPct(e.target.value)}
                hint="Max % of booking total payable via points"
              />
              <Input
                label="Minimum points to redeem"
                value={minPointsToRedeem}
                onChange={(e) => setMinPointsToRedeem(e.target.value)}
                hint="Minimum balance required to redeem"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <Button onClick={saveRedemptionRules} isLoading={isSaving}>Save Redemption Rules</Button>
            </div>
          </div>
        )}

        {/* ─── Campaigns ─── */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-100">Promotional Campaigns</h2>
                <p className="text-sm text-slate-400 mt-1">Create point multiplier campaigns (e.g., double points weekends)</p>
              </div>
              <Button onClick={() => openCampaignModal()}>Add Campaign</Button>
            </div>

            <Table<LoyaltyCampaign>
              columns={[
                { key: 'name', header: 'Name', render: (c) => <span className="font-medium text-slate-200">{c.name}</span> },
                { key: 'multiplier', header: 'Multiplier', render: (c) => <span className="text-cyan-400 font-semibold">{c.multiplier}x</span> },
                {
                  key: 'dates', header: 'Period', render: (c) => (
                    <span className="text-sm text-slate-400">
                      {new Date(c.startDate).toLocaleDateString()} — {new Date(c.endDate).toLocaleDateString()}
                    </span>
                  ),
                },
                {
                  key: 'services', header: 'Services', render: (c) => (
                    <span className="text-sm text-slate-400">
                      {c.washServiceIds && c.washServiceIds.length > 0
                        ? c.washServiceIds.map((id) => washServices.find((ws) => ws.id === id)?.name || 'Unknown').join(', ')
                        : 'All services'}
                    </span>
                  ),
                },
                {
                  key: 'status', header: 'Status', render: (c) => {
                    const s = getCampaignStatus(c);
                    return <Badge variant={s.variant}>{s.label}</Badge>;
                  },
                },
                {
                  key: 'actions', header: '', render: (c) => (
                    <div className="flex items-center gap-2">
                      <Toggle checked={c.isActive} onChange={() => toggleCampaign(c)} />
                      <button onClick={() => openCampaignModal(c)} className="text-sm text-cyan-400 hover:text-cyan-300">Edit</button>
                      <button onClick={() => deleteCampaign(c.id)} className="text-sm text-red-400 hover:text-red-300">Delete</button>
                    </div>
                  ),
                },
              ]}
              data={config?.activeCampaigns ?? []}
              keyExtractor={(c) => c.id}
              emptyMessage="No campaigns yet"
              emptyDescription="Create a promotional campaign to boost customer engagement"
            />
          </div>
        )}
      </div>

      {/* Campaign Modal */}
      <Modal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        title={editingCampaign ? 'Edit Campaign' : 'New Campaign'}
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsCampaignModalOpen(false)}>Cancel</Button>
            <Button onClick={saveCampaign} isLoading={isSaving}>
              {editingCampaign ? 'Update' : 'Create'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Campaign Name"
            value={campaignForm.name}
            onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
            required
          />
          <Input
            label="Points Multiplier"
            value={campaignForm.multiplier}
            onChange={(e) => setCampaignForm({ ...campaignForm, multiplier: e.target.value })}
            hint="e.g., 2 for double points, 3 for triple"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={campaignForm.startDate}
              onChange={(e) => setCampaignForm({ ...campaignForm, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={campaignForm.endDate}
              onChange={(e) => setCampaignForm({ ...campaignForm, endDate: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Apply to Services</label>
            <div className="space-y-2 max-h-48 overflow-y-auto p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignForm.washServiceIds.length === 0}
                  onChange={() => setCampaignForm({ ...campaignForm, washServiceIds: [] })}
                  className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500/30"
                />
                All services
              </label>
              {washServices.map((ws) => (
                <label key={ws.id} className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={campaignForm.washServiceIds.includes(ws.id)}
                    onChange={(e) => {
                      const ids = e.target.checked
                        ? [...campaignForm.washServiceIds, ws.id]
                        : campaignForm.washServiceIds.filter((id) => id !== ws.id);
                      setCampaignForm({ ...campaignForm, washServiceIds: ids });
                    }}
                    className="rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500/30"
                  />
                  {ws.name}
                </label>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Toggle
              checked={campaignForm.isActive}
              onChange={(val) => setCampaignForm({ ...campaignForm, isActive: val })}
            />
            <span className="text-sm text-slate-300">Active immediately</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
