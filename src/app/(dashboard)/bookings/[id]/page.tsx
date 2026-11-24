interface BookingDetailPageProps {
  params: { id: string };
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Booking {params.id}</h1>
      <p className="mt-2 text-muted-foreground">Detail page coming in a future phase.</p>
    </div>
  );
}
