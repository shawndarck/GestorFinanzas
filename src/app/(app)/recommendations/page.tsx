import { SimpleListPage } from "@/components/insight-pages";

export default function RecommendationsPage() {
  return <SimpleListPage title="Recomendaciones" description="Consejos claros, directos y accionables segun tus datos." endpoint="/api/recommendations" mode="recommendations" />;
}
