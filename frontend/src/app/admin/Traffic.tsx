import Chart from "./Chart";
import { series } from "@/data/traffic";
export default async function Traffic() {
  return <Chart days={await series()} />;
}
