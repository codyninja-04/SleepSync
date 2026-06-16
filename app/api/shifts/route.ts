import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { ShiftType } from '@/types';

// POST /api/shifts — log a batch of shifts for a week as JSON.
// The UI normally writes shifts through server actions, but this route exists
// for programmatic/bulk entry (e.g. importing a roster).
interface IncomingShift {
  shift_type: ShiftType;
  start_time: string;
  end_time: string;
  location?: string | null;
  notes?: string | null;
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  let body: { shifts?: IncomingShift[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const shifts = (body.shifts ?? []).filter((s) => s.start_time && s.end_time && s.shift_type);
  if (shifts.length === 0) {
    return NextResponse.json({ error: 'No valid shifts provided' }, { status: 400 });
  }

  const { error } = await supabase.from('shifts').insert(
    shifts.map((s) => ({
      user_id: user.id,
      shift_type: s.shift_type,
      start_time: new Date(s.start_time).toISOString(),
      end_time: new Date(s.end_time).toISOString(),
      location: s.location ?? null,
      notes: s.notes ?? null,
    })),
  );

  if (error) {
    return NextResponse.json({ error: 'Could not save shifts' }, { status: 500 });
  }

  return NextResponse.json({ inserted: shifts.length });
}
