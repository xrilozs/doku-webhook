const supabase = require('../database/supabase');

class DokuLogService {
    // Create new doku log
    async createLog(payload) {
        try {
            // Store payload as text (JSON stringified)
            const payloadText = typeof payload === 'string' ? payload : JSON.stringify(payload);
            
            const { data, error } = await supabase
                .from('doku_log')
                .insert([
                    {
                        payload: payloadText
                    }
                ])
                .select()
                .single();

            if (error) {
                console.error('Error creating doku log:', error);
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Service error creating log:', error);
            throw error;
        }
    }

    // Get list of doku logs with pagination
    async getLogs(page = 1, limit = 10, startDate = null, endDate = null) {
        try {
            const offset = (page - 1) * limit;
            
            let query = supabase
                .from('doku_log')
                .select('*', { count: 'exact' })
                .order('created_at', { ascending: false });
            
            // Apply date filters if provided
            if (startDate) {
                query = query.gte('created_at', startDate + 'T00:00:00.000Z');
            }
            if (endDate) {
                query = query.lte('created_at', endDate + 'T23:59:59.999Z');
            }
            
            const { data, error, count } = await query.range(offset, offset + limit - 1);

            if (error) {
                console.error('Error fetching doku logs:', error);
                throw error;
            }

            return {
                data: data || [],
                pagination: {
                    page,
                    limit,
                    total: count || 0,
                    totalPages: Math.ceil((count || 0) / limit)
                }
            };
        } catch (error) {
            console.error('Service error fetching logs:', error);
            throw error;
        }
    }

    // Get detail of specific doku log by id
    async getLogDetail(id) {
        try {
            const { data, error } = await supabase
                .from('doku_log')
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                console.error('Error fetching doku log detail:', error);
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Service error fetching log detail:', error);
            throw error;
        }
    }

    // Get total count of logs
    async getLogCount() {
        try {
            const { count, error } = await supabase
                .from('doku_log')
                .select('*', { count: 'exact', head: true });

            if (error) {
                console.error('Error counting doku logs:', error);
                throw error;
            }

            return count || 0;
        } catch (error) {
            console.error('Service error counting logs:', error);
            throw error;
        }
    }

    // Clear all logs
    async clearAllLogs() {
        try {
            const { error } = await supabase
                .from('doku_log')
                .delete()
                .neq('id', 0); // Delete all records

            if (error) {
                console.error('Error clearing doku logs:', error);
                throw error;
            }

            return { success: true, message: 'All logs cleared successfully' };
        } catch (error) {
            console.error('Service error clearing logs:', error);
            throw error;
        }
    }
}

module.exports = new DokuLogService();

