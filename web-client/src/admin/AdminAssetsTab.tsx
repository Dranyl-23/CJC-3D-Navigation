import { CheckCircle2, FileBox, RefreshCw, Upload } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { ConfidenceLevel, PublicationStatus } from '../campus-data/types';
import { AdminConfidenceBadge, PublicationStatusBadge } from './AdminBadges';
import type { AdminMediaAssetRecord } from './types';
import { useAdminStore } from './useAdminStore';

export function AdminAssetsTab() {
  const getClient = useAdminStore((s) => s.getClient);
  const apiBaseUrl = useAdminStore((s) => s.apiBaseUrl);
  const hasPermission = useAdminStore((s) => s.hasPermission);
  const setNotice = useAdminStore((s) => s.setNotice);

  const canUpload = hasPermission('assets.upload');
  const canPublish = hasPermission('content.publish');

  const [assets, setAssets] = useState<AdminMediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [entityId, setEntityId] = useState('bldg-norbert');
  const [version, setVersion] = useState('1.0.0');
  const [status, setStatus] = useState<PublicationStatus>('draft');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('provisional');

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getClient().listAssets();
      setAssets(res.data);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load media assets.',
      });
    } finally {
      setLoading(false);
    }
  }, [getClient, setNotice]);

  useEffect(() => {
    void fetchAssets();
  }, [fetchAssets]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (entityId.trim()) formData.append('entity_id', entityId.trim());
      formData.append('version', version.trim() || '0.1.0');
      formData.append('status', status);
      formData.append('confidence', confidence);

      const res = await getClient().uploadAsset(formData);
      setSelectedFile(null);
      setNotice({
        type: 'success',
        text: `Uploaded ${res.data.id} (SHA-256: ${res.data.checksum.slice(0, 12)}…)`,
      });
      await fetchAssets();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Asset upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handlePublishAsset = async (asset: AdminMediaAssetRecord) => {
    try {
      await getClient().updateAsset(asset.id, { status: 'published' });
      setNotice({ type: 'success', text: `Published asset ${asset.id}.` });
      await fetchAssets();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to publish asset.',
      });
    }
  };

  return (
    <section aria-label="3D and reference media asset management" className="space-y-4">
      {canUpload && (
        <form
          onSubmit={handleUpload}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-cjc-red" aria-hidden="true" />
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Hardened Asset Upload Pipeline
              </h2>
            </div>
            <span className="text-[11px] text-slate-500">
              Allowed: .glb, .ktx2, .png, .webp, .jpg, .pdf (magic-byte &amp; SHA-256 verified)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="file"
              aria-label="Select 3D model or reference file"
              accept=".glb,.ktx2,.png,.webp,.jpg,.jpeg,.pdf"
              required
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700 lg:col-span-2"
            />
            <input
              value={entityId}
              onChange={(e) => setEntityId(e.target.value)}
              placeholder="Entity ID (e.g. bldg-norbert)"
              className="rounded-lg border border-slate-200 px-3 py-2 font-mono"
            />
            <input
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="Version (e.g. 1.0.0)"
              className="rounded-lg border border-slate-200 px-3 py-2 font-mono"
            />
            <div className="flex gap-2">
              <select
                aria-label="Uploaded asset status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PublicationStatus)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2"
              >
                <option value="draft">Draft</option>
                <option value="published" disabled={!canPublish}>
                  Published
                </option>
              </select>
              <select
                aria-label="Uploaded asset confidence"
                value={confidence}
                onChange={(e) => setConfidence(e.target.value as ConfidenceLevel)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2"
              >
                <option value="provisional">Provisional</option>
                <option value="owner_confirmed">Owner Confirmed</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Remote URLs are prohibited; uploaded binaries are stored outside public web roots.
            </span>
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cjc-red px-4 py-2 text-xs font-semibold text-white hover:bg-cjc-red-dark disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{uploading ? 'Verifying & Uploading...' : 'Upload Asset'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileBox className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h3 className="text-xs font-semibold text-slate-900">
              Registered Media Assets ({assets.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void fetchAssets()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>

        <table className="w-full min-w-[740px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-2.5">Asset &amp; Entity</th>
              <th className="px-4 py-2.5">Mode / Version</th>
              <th className="px-4 py-2.5">SHA-256 / Size</th>
              <th className="px-4 py-2.5">Status &amp; Confidence</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading assets...
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <div className="font-mono font-semibold text-slate-900">{asset.id}</div>
                    <div className="text-[11px] text-slate-500">
                      entity: <span className="font-mono">{asset.entity_id ?? '—'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                    {asset.render_mode} · v{asset.version}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">
                    {asset.checksum ? `${asset.checksum.slice(0, 12)}…` : '—'} ·{' '}
                    {asset.size_bytes > 0 ? `${(asset.size_bytes / 1024).toFixed(1)} KB` : '0 B'}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <PublicationStatusBadge status={asset.status} />
                      <AdminConfidenceBadge confidence={asset.confidence} />
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {asset.file_path && (
                        <a
                          href={`${apiBaseUrl}/assets/${encodeURIComponent(asset.id)}/file`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          File
                        </a>
                      )}
                      {canPublish && asset.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => void handlePublishAsset(asset)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Publish</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
