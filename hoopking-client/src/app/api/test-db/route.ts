// Database connection test endpoint
import { NextResponse } from 'next/server'
import { supabase } from '../../../lib/supabase/client'

export async function GET() {
  try {
    // Test database connection
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (error) {
      return NextResponse.json({
        success: false,
        error: `Database connection failed: ${error.message}`
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Database connection successful!',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: `Connection test failed: ${error}`
    }, { status: 500 })
  }
}