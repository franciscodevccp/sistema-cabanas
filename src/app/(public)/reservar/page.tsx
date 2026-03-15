import { getPropertiesWithUnits } from "./actions";
import { ReservarFlow } from "./reservar-flow";

export const dynamic = "force-dynamic";

export default async function ReservarPage() {
  const properties = await getPropertiesWithUnits();

  return (
    <div className="min-h-screen bg-zinc-50 font-display dark:bg-zinc-950">
      <ReservarFlow properties={properties} />
    </div>
  );
}
