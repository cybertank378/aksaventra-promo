import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";

const foundationPillars = [
  {
    id: "cbt-proctoring",
    badge: "Pilar 1",
    title: "Aksaventra CBT Proctoring",
    description:
      "Pengawasan ujian berbasis komputer secara real-time dengan anti-cheat browser dan stabilitas tinggi.",
  },
  {
    id: "portable-engine",
    badge: "Pilar 2",
    title: "Portable Exam Engine",
    description:
      "Server ujian lokal/LAN terenkripsi berarsitektur offline-first untuk kesiapan penuh di lingkungan sekolah.",
  },
  {
    id: "lms-sync",
    badge: "Pilar 3",
    title: "Integrasi LMS & Jasa Sekolah",
    description:
      "Sinkronisasi nilai otomatis, migrasi bank soal HOTS/AKM, serta pendampingan operator dan guru.",
  },
] as const;

export default function HomePage() {
  return (
    <Box as="main" className="min-h-screen bg-background py-12 sm:py-16">
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Box
            as="section"
            className="rounded-2xl bg-surface-dark px-6 py-10 text-surface-dark-foreground shadow-lg sm:px-10 sm:py-14"
          >
            <Flex direction="col" gap="md" className="max-w-3xl">
              <Flex align="center" gap="sm" wrap="wrap">
                <Badge variant="darkSubtle">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Aksaventra Foundation Ready
                </Badge>
                <Badge variant="success">Hexagonal + Antislop UI</Badge>
              </Flex>
              <Typography variant="h1" tone="inverse">
                Ekosistem Aplikasi Ujian &amp; Digitalisasi Sekolah Aksaventra
              </Typography>
              <Typography variant="lead" tone="inverseMuted">
                Fondasi arsitektur Hexagonal, aturan ketat Biome, dan pustaka komponen atomik tanpa
                elemen HTML native telah aktif dan siap digunakan untuk pembangunan modul domain
                katalog serta CMS.
              </Typography>
            </Flex>
          </Box>

          <Separator />

          <Box as="section">
            <Flex direction="col" gap="lg">
              <Flex direction="col" gap="xs">
                <Typography variant="h2">Pilar Ekosistem Aksaventra</Typography>
                <Typography variant="muted">
                  Seluruh elemen antarmuka ini dirender 100% dari komponen atomik di{" "}
                  <Typography variant="code" as="code">
                    @/components/ui/
                  </Typography>
                  .
                </Typography>
              </Flex>

              <Grid cols={3} gap="md">
                {foundationPillars.map((pillar) => (
                  <Card key={pillar.id}>
                    <CardHeader>
                      <Flex justify="between" align="center" gap="sm">
                        <Badge variant="secondary">{pillar.badge}</Badge>
                      </Flex>
                      <CardTitle className="pt-2">{pillar.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>{pillar.description}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </Grid>
            </Flex>
          </Box>
        </Flex>
      </Container>
    </Box>
  );
}
