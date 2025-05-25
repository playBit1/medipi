import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { DispensingStatus } from '@/types/dispenser';

type IncomingLogData = {
  dispenserId: string; // Serial number
  timestamp: string;
  scheduleId: string;
  status: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  details?: any;
};

// POST /api/logs - Save dispenser logs to database
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle both single logs and arrays
    const logsArray = Array.isArray(body) ? body : [body];

    const results = [];

    for (const logInput of logsArray) {
      try {
        // Extract log data (handle both wrapped and unwrapped formats)
        const logData: IncomingLogData =
          logInput.type === 'logs' ? logInput.data.payload : logInput;

        // Validate required fields
        if (
          !logData.dispenserId ||
          !logData.scheduleId ||
          !logData.timestamp ||
          !logData.status
        ) {
          results.push({
            success: false,
            error: 'Missing required fields',
            data: logData,
          });
          continue;
        }

        // Lookup dispenser by serial number
        const dispenser = await prisma.dispenser.findUnique({
          where: { serialNumber: logData.dispenserId },
        });

        if (!dispenser) {
          results.push({
            success: false,
            error: `Dispenser not found: ${logData.dispenserId}`,
            data: logData,
          });
          continue;
        }

        // Lookup schedule and get medication info
        const schedule = await prisma.schedule.findUnique({
          where: { id: logData.scheduleId },
          include: {
            chambers: {
              include: {
                medication: {
                  select: {
                    id: true,
                    name: true,
                    dosageUnit: true,
                  },
                },
              },
            },
          },
        });

        if (!schedule) {
          results.push({
            success: false,
            error: `Schedule not found: ${logData.scheduleId}`,
            data: logData,
          });
          continue;
        }

        // Build medications JSON from schedule
        const medications = schedule.chambers.map((chamber) => ({
          id: chamber.medicationId,
          name: chamber.medication.name,
          amount: chamber.dosageAmount,
        }));

        // Validate and map status
        const validStatuses = Object.values(DispensingStatus);
        const mappedStatus = validStatuses.includes(
          logData.status as DispensingStatus
        )
          ? (logData.status as DispensingStatus)
          : DispensingStatus.ERROR;

        // Create dispenser log
        const dispenserLog = await prisma.dispenserLog.create({
          data: {
            dispenserId: dispenser.id,
            scheduleId: logData.scheduleId,
            timestamp: new Date(logData.timestamp),
            status: mappedStatus,
            medications: JSON.stringify(medications),
            synced: false,
          },
        });

        results.push({
          success: true,
          logId: dispenserLog.id,
          data: logData,
        });
      } catch (error) {
        console.error('Error processing individual log:', error);
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          data: logInput,
        });
      }
    }

    // Return results
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;

    return NextResponse.json(
      {
        success: failureCount === 0,
        totalProcessed: results.length,
        successCount,
        failureCount,
        results,
      },
      {
        status: failureCount === 0 ? 201 : 207, // 207 = Multi-Status for partial success
      }
    );
  } catch (error) {
    console.error('Error in logs API:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process logs',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
