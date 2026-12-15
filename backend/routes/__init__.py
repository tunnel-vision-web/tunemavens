from .admin_router import router as admin_router
from .auth_router import router as auth_router
from .contracts_router import router as contracts_router
from .dashboard_router import router as dashboard_router
from .deals_router import router as deals_router
from .users_router import router as users_router
from .sso_router import router as sso_router
from .payments_router import router as payments_router
from .connect_router import router as connect_router
from .usage_router import router as usage_router
from .ticketing_router import router as ticketing_router
from .storefront_router import router as storefront_router
from .distro_router import router as distro_router
from .stream_router import router as stream_router
from .match_router import router as match_router
from .social_ai_router import router as social_ai_router
from .crm_router import router as crm_router
from .cms_router import router as cms_router
from .seo_router import router as seo_router
from .djpool_router import router as djpool_router
from .storage_router import router as storage_router
from .epk_router import router as epk_router
from .catalog_router import router as catalog_router
from .corporate_ads_router import router as corporate_ads_router
from .role_tiers_router import router as role_tiers_router
from .support_router import router as support_router
from .blog_router import router as blog_router
from .affiliate_router import router as affiliate_router
from .tours_router import router as tours_router
from .vc_router import router as vc_router
from .events_router import router as events_router
from .podcasts_router import router as podcasts_router
from .publishing_router import router as publishing_router
from .confidentiality_router import router as confidentiality_router
from .social_graph_router import router as social_graph_router
from .community_router import router as community_router
from .backend_admin_router import router as backend_admin_router
from .media_house_router import router as media_house_router
from .dj_mixes_router import router as dj_mixes_router, alias_router as dj_mixes_alias_router
from .playlists_router import router as playlists_router
from .admin import router as admin_console_router
from .cms import router as mother_cms_router
from .ai import router as ai_cms_router
from .sentinel import router as sentinel_router
from .seo import router as admin_seo_router
from .marketplace import router as marketplace_router
from .careers import router as careers_router

__all__ = [
    "admin_router",
    "admin_console_router",
    "backend_admin_router",
    "auth_router",
    "contracts_router",
    "dashboard_router",
    "deals_router",
    "users_router",
    "sso_router",
    "payments_router",
    "connect_router",
    "usage_router",
    "ticketing_router",
    "storefront_router",
    "distro_router",
    "stream_router",
    "match_router",
    "social_ai_router",
    "crm_router",
    "cms_router",
    "mother_cms_router",
    "ai_cms_router",
    "sentinel_router",
    "admin_seo_router",
    "seo_router",
    "djpool_router",
    "storage_router",
    "epk_router",
    "catalog_router",
    "corporate_ads_router",
    "role_tiers_router",
    "support_router",
    "blog_router",
    "affiliate_router",
    "tours_router",
    "vc_router",
    "events_router",
    "podcasts_router",
    "publishing_router",
    "confidentiality_router",
    "social_graph_router",
    "community_router",
    "media_house_router",
    "dj_mixes_router",
    "dj_mixes_alias_router",
    "marketplace_router",
    "careers_router",
]
