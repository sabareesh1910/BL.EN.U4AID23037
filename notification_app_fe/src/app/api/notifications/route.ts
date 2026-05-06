import { NextRequest, NextResponse } from 'next/server';
import { fetchEvaluationNotifications, sendEvaluationLog } from '../../../../../logging_middleware/src/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const responseHeaders = {
    'Cache-Control': 'no-store',
  };

  try {
    const data = await fetchEvaluationNotifications({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      notification_type: searchParams.get('notification_type'),
    });

    await sendEvaluationLog({
      stack: 'backend',
      level: 'info',
      package: 'route',
      message: `Notification proxy served page=${searchParams.get('page') ?? '1'} limit=${searchParams.get('limit') ?? '10'}`,
    });

    return NextResponse.json(data, { headers: responseHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch notifications';

    await sendEvaluationLog({
      stack: 'backend',
      level: 'error',
      package: 'route',
      message: `Notification proxy failed: ${message}`,
    }).catch(() => undefined);

    return NextResponse.json({ message }, { status: 500, headers: responseHeaders });
  }
}
