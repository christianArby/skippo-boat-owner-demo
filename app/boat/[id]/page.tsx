import { MOCK_MEMBERS } from "../../mockData";
import BoatProfileClient from "./BoatProfileClient";

export function generateStaticParams() {
  return MOCK_MEMBERS.map((m) => ({ id: m.id }));
}

export default function BoatProfilePage() {
  return <BoatProfileClient />;
}
