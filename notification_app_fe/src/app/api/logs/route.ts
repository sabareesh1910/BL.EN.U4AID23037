import { NextRequest, NextResponse } from 'next/server';
import { sendEvaluationLog } from '../../../../../logging_middleware/src/server';
import type { LogPayload } from '../../../../../logging_middleware/src/types';

export async function POST(request: NextRequest) {
  const responseHeaders = {
    'Cache-Control': 'no-store',
  };

  try {
    const payload = (await request.json()) as LogPayload;
    const result = await sendEvaluationLog(payload);
    return NextResponse.json(result, { headers: responseHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create log';
    return NextResponse.json({ message }, { status: 500, headers: responseHeaders });
  }
}
