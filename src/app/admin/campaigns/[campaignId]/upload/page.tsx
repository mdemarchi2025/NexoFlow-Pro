import { adminDb } from "@/firebase/server-config";
import { DocumentData } from "firebase/firestore";
import { AlertCircle } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import UploadMediaComponent from "./UploadMediaClient";

// Server Component Wrapper
export default async function AdminUploadMediaPage({
  params,
}: {
  params: { campaignId: string };
}) {
  let campaignData: DocumentData | null = null;
  try {
    const campaignRef = adminDb.collection("campaigns").doc(params.campaignId);
    const campaignSnap = await campaignRef.get();
    if (campaignSnap.exists) {
      campaignData = campaignSnap.data() as DocumentData;
    }
  } catch (error) {
    console.error("Failed to fetch campaign data on server:", error);
  }

  if (!campaignData) {
    return (
      <Card className="max-w-xl mx-auto">
        <CardHeader className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
          <CardTitle className="mt-4">Campanha não encontrada</CardTitle>
          <CardDescription>
            Não foi possível carregar os dados da campanha no servidor.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <UploadMediaComponent
      campaign={campaignData}
      campaignId={params.campaignId}
    />
  );
}
