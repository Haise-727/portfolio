import { Plain } from "@/ui/plain";
import { Skip } from "@/ui/skip";
import { Phone } from "@/stage/phone";
import { Stage } from "@/stage/stage";

export default function Home() {
  return (
    <>
      <Skip />
      <Stage />
      <Phone />
      <Plain />
    </>
  );
}
