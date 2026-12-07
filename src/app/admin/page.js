'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SESSION_MESSAGES, SESSION_STATUS } from '@/modules/cms/domain/adminSession';
import { CMS_TARGETS, TARGET_LABELS, resolveConnection } from '@/modules/cms/domain/navigation';
import { useAdminSession } from '@/modules/cms/hooks/useAdminSession';
import { useCmsDrawer } from '@/modules/cms/hooks/useCmsDrawer';
import { usePreviewFrame } from '@/modules/cms/hooks/usePreviewFrame';
import AdminLogin from '@/modules/cms/ui/AdminLogin';
import CmsPageHeader from '@/modules/cms/ui/CmsPageHeader';
import { CMS_SECTION_GUIDANCE } from '@/modules/cms/ui/CmsQuickGuide';
import CmsSidebar from '@/modules/cms/ui/CmsSidebar';
import FeedbackBanner from '@/modules/cms/ui/FeedbackBanner';
import { EMPTY_NOTICE } from '@/modules/cms/domain/notices';
import { useLandingEditor } from '@/modules/landing/hooks/useLandingEditor';
import LandingModule from '@/modules/landing/ui/LandingModule';
import { useMetrics } from '@/modules/metrics/hooks/useMetrics';
import MetricsModule from '@/modules/metrics/ui/MetricsModule';
import { useArticleEditor } from '@/modules/posts/hooks/useArticleEditor';
import { usePosts } from '@/modules/posts/hooks/usePosts';
import ArticlesModule from '@/modules/posts/ui/ArticlesModule';
import { useSiteEditor } from '@/modules/sites/hooks/useSiteEditor';
import SitesModule from '@/modules/sites/ui/SitesModule';
import { apiClient } from '@/shared/http/apiClient';
import { useTheme } from '@/shared/hooks/useTheme';
import '@/styles/admin.css';
import '@/styles/blog.css';

// /admin pide la contraseña antes de montar el panel: sin sesión no se carga ningún dato.
export default function AdminCmsPage() {
  const session = useAdminSession();
  if (session.status !== SESSION_STATUS.OPEN) return <AdminLogin session={session} />;
  return <AdminWorkspace onLogout={session.logout} />;
}

function AdminWorkspace({ onLogout }) {
  const [activeTarget, setActiveTarget] = useState(CMS_TARGETS.BLOG);
  const [feedback, setFeedback] = useState(EMPTY_NOTICE);
  const [theme, toggleTheme] = useTheme();
  const drawer = useCmsDrawer();
  const { shellRef: previewRef, ...frame } = usePreviewFrame({ setFeedback });
  const mainRef = useRef(null);
  const loadAllDataRef = useRef(async () => {});
  const reloadAll = useCallback(() => loadAllDataRef.current(), []);

  const { metrics, metricsState, refreshMetrics, applyMetricsResult } = useMetrics({
    active: activeTarget === CMS_TARGETS.METRICS
  });
  const { posts, source: postsSource, applyPostsResult } = usePosts({ setFeedback });
  const landing = useLandingEditor({ setFeedback });
  const sites = useSiteEditor({
    setFeedback,
    reloadAll,
    onActivate: () => setActiveTarget(CMS_TARGETS.STATIC),
    isActive: activeTarget === CMS_TARGETS.STATIC
  });

  const selectTarget = (target, route) => {
    drawer.close();
    setActiveTarget(target);
    setFeedback(EMPTY_NOTICE);
    void apiClient.recordActivity('navigation_view', route || `/admin/${target}`, sites.selectedSiteId).finally(refreshMetrics);
  };

  const article = useArticleEditor({
    setFeedback,
    reloadAll,
    activitySiteId: sites.selectedSiteId,
    navigate: selectTarget,
    onEditStart: () => {
      setActiveTarget(CMS_TARGETS.BLOG);
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  const { applyLoadResults: applySiteResults } = sites;
  const loadAllData = useCallback(async () => {
    const [postsResult, sitesResult, templatesResult, metricsResult] = await Promise.allSettled([
      apiClient.getPosts({ fallback: false }),
      apiClient.getSites('all'),
      apiClient.getSiteTemplates(),
      apiClient.getMetrics()
    ]);
    applyPostsResult(postsResult);
    applySiteResults(templatesResult, sitesResult);
    applyMetricsResult(metricsResult);
  }, [applyMetricsResult, applyPostsResult, applySiteResults]);

  useEffect(() => {
    loadAllDataRef.current = loadAllData;
  }, [loadAllData]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAllData());
    void apiClient.recordActivity('navigation_view', '/admin');
  }, [loadAllData]);

  const saveShortcutRef = useRef(null);
  useEffect(() => {
    if (activeTarget === CMS_TARGETS.BLOG && article.articleTab === 'write') {
      saveShortcutRef.current = () => article.savePost(article.article.status);
    } else if (activeTarget === CMS_TARGETS.LANDING) {
      saveShortcutRef.current = () => landing.saveLanding();
    } else if (activeTarget === CMS_TARGETS.STATIC && sites.workspaceTab === 'edit') {
      saveShortcutRef.current = () => sites.saveSite();
    } else {
      saveShortcutRef.current = null;
    }
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      const save = saveShortcutRef.current;
      if (!save) return;
      event.preventDefault();
      void save();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const hasUnsavedChanges = article.isDirty || landing.isDirty || sites.isDirty;
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const warnBeforeLeaving = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [hasUnsavedChanges]);

  const logout = () => {
    if (hasUnsavedChanges && !window.confirm(SESSION_MESSAGES.logoutWithChanges)) return;
    onLogout();
  };

  const openSite = (site) => {
    if (!sites.openSite(site)) return;
    selectTarget(CMS_TARGETS.STATIC, `/admin/static/${site.id}`);
  };

  const connection = resolveConnection({
    target: activeTarget,
    postsSource,
    landingSource: landing.source,
    siteSource: sites.sitesSource,
    siteCatalogSource: sites.catalogSource,
    metricsState
  });

  const hasActionFooter =
    activeTarget === CMS_TARGETS.LANDING ||
    (activeTarget === CMS_TARGETS.BLOG && article.articleTab === 'write') ||
    (activeTarget === CMS_TARGETS.STATIC && sites.workspaceTab === 'edit');
  const banner = hasActionFooter ? null : <FeedbackBanner feedback={feedback} />;

  return (
    <div className="cms-layout">
      <CmsSidebar
        open={drawer.isOpen}
        onClose={drawer.close}
        activeTarget={activeTarget}
        onSelectTarget={selectTarget}
        postsCount={posts.length}
        sites={sites.sites}
        selectedSiteId={sites.selectedSiteId}
        onOpenSite={openSite}
        onNewSite={() => sites.startNewSite()}
        canCreateSite={sites.catalogSource === 'api'}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={logout}
      />

      <main className="cms-main" ref={mainRef}>
        <CmsPageHeader
          title={TARGET_LABELS[activeTarget]}
          help={CMS_SECTION_GUIDANCE[activeTarget]}
          connection={connection}
          menuOpen={drawer.isOpen}
          onToggleMenu={drawer.toggle}
        />

        {activeTarget === CMS_TARGETS.LANDING && <LandingModule editor={landing} feedback={feedback} frame={frame} previewRef={previewRef} />}

        {activeTarget === CMS_TARGETS.BLOG && (
          <ArticlesModule
            editor={article}
            posts={posts}
            postsSource={postsSource}
            feedback={feedback}
            frame={frame}
            previewRef={previewRef}
            banner={banner}
          />
        )}

        {activeTarget === CMS_TARGETS.STATIC && (
          <SitesModule
            editor={sites}
            feedback={feedback}
            frame={frame}
            previewRef={previewRef}
            banner={banner}
            onOpenSite={openSite}
          />
        )}

        {activeTarget === CMS_TARGETS.METRICS && (
          <MetricsModule metrics={metrics} metricsState={metricsState} onRefresh={refreshMetrics} banner={banner} />
        )}
      </main>
    </div>
  );
}
