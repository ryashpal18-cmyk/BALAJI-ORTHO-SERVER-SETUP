import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MedicineCatalog } from "@/pages/MedicineMaster";
import { Package } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceCatalogManager } from "@/components/ServiceCatalogManager";

export default function Products() {
  return (
    <DashboardLayout>
      <div className="space-y-6 page-enter">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><Package className="h-6 w-6" /> Add Product</h1>
          <p className="mt-1 text-sm text-muted-foreground">बिलिंग के लिए सेवाओं और दवाओं के रेट सेव करें।</p>
        </div>
        <Tabs defaultValue="services">
          <TabsList>
            <TabsTrigger value="services">Services &amp; Products</TabsTrigger>
            <TabsTrigger value="medicines">Medicines</TabsTrigger>
          </TabsList>
          <TabsContent value="services">
            <Card className="max-w-3xl">
              <CardHeader><CardTitle>सेवाएँ और रेट-लिस्ट</CardTitle></CardHeader>
              <CardContent><ServiceCatalogManager /></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="medicines"><MedicineCatalog /></TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
