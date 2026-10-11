import { CertCatalog } from "@/components/CertCatalog";
import { PageHeader } from "@/components/ui";

export default function CertificationsPage() {
  return (
    <div>
      <PageHeader
        title="Certifications"
        subtitle="Les certifications qui prouvent tes compétences : à quoi elles servent, combien elles coûtent, comment elles se comparent, et dans quel ordre les passer."
      />
      <CertCatalog />
    </div>
  );
}
